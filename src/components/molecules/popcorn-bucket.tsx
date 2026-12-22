import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
	type GenreStyle,
	resolveGenreStyle,
} from "#/features/movies/genre-styles";
import { PopcornBucketArt } from "./popcorn-bucket-art";

type Tick = (time: number, delta: number) => void;

type SceneState = {
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	renderer: THREE.WebGLRenderer;
	tilt: THREE.Group;
	spinner: THREE.Group;
	rimLight: THREE.PointLight;
	accentLight: THREE.PointLight;
	environment: THREE.Texture;
	ticks: Tick[];
	reduced: boolean;
	visible: boolean;
	appearAt: number;
	pointer: { x: number; y: number; targetX: number; targetY: number };
};

const BUCKET_PROFILE = [
	new THREE.Vector2(0.47, -0.88),
	new THREE.Vector2(0.53, -0.84),
	new THREE.Vector2(0.76, 0.76),
	new THREE.Vector2(0.79, 0.82),
];

const BUCKET_BOTTOM = -0.88;
const BUCKET_HEIGHT = 1.7;

/**
 * LatheGeometry spaces `v` by profile point index rather than height, which
 * makes a four-point bucket stretch the texture. Re-map `v` to real height so
 * the printed band and pattern keep their proportions.
 */
function mapHeightToUv(geometry: THREE.BufferGeometry) {
	const position = geometry.attributes.position;
	const uv = geometry.attributes.uv;
	for (let index = 0; index < position.count; index++) {
		const height = (position.getY(index) - BUCKET_BOTTOM) / BUCKET_HEIGHT;
		uv.setY(index, THREE.MathUtils.clamp(height, 0, 1));
	}
	uv.needsUpdate = true;
}

let gradientMap: THREE.DataTexture | undefined;

function getGradientMap() {
	if (!gradientMap) {
		const steps = new Uint8Array([48, 116, 184, 255]);
		gradientMap = new THREE.DataTexture(
			steps,
			steps.length,
			1,
			THREE.RedFormat,
		);
		gradientMap.minFilter = THREE.NearestFilter;
		gradientMap.magFilter = THREE.NearestFilter;
		gradientMap.generateMipmaps = false;
		gradientMap.needsUpdate = true;
	}
	return gradientMap;
}

function mulberry32(seed: number) {
	let value = seed;
	return () => {
		value |= 0;
		value = (value + 0x6d2b79f5) | 0;
		let t = Math.imul(value ^ (value >>> 15), 1 | value);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function createBucketTexture(style: GenreStyle) {
	const width = 1024;
	const height = 512;
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) return undefined;

	context.fillStyle = style.paper;
	context.fillRect(0, 0, width, height);

	const shade = context.createLinearGradient(0, 0, 0, height);
	shade.addColorStop(0, "rgba(255,255,255,.14)");
	shade.addColorStop(0.45, "rgba(255,255,255,0)");
	shade.addColorStop(1, "rgba(0,0,0,.38)");
	context.fillStyle = shade;
	context.fillRect(0, 0, width, height);

	context.save();
	context.fillStyle = style.patternColor;
	context.strokeStyle = style.patternColor;
	context.globalAlpha = 0.82;

	switch (style.pattern) {
		case "stripes": {
			context.translate(width / 2, height / 2);
			context.rotate(-0.36);
			for (let x = -width; x < width; x += 96) {
				context.fillRect(x, -height, 38, height * 2);
			}
			break;
		}
		case "dots": {
			for (let y = 24; y < height; y += 62) {
				for (let x = 24; x < width; x += 62) {
					context.beginPath();
					context.arc(x + ((y / 62) % 2) * 31, y, 12, 0, Math.PI * 2);
					context.fill();
				}
			}
			break;
		}
		case "splatter": {
			const random = mulberry32(17);
			for (let i = 0; i < 46; i++) {
				const x = random() * width;
				const y = random() * height;
				const radius = 3 + random() * 24;
				context.globalAlpha = 0.3 + random() * 0.55;
				context.beginPath();
				context.ellipse(
					x,
					y,
					radius,
					radius * (0.5 + random() * 0.9),
					random() * Math.PI,
					0,
					Math.PI * 2,
				);
				context.fill();
			}
			break;
		}
		case "grid": {
			context.lineWidth = 2.5;
			for (let x = 0; x < width; x += 64) {
				context.beginPath();
				context.moveTo(x, 0);
				context.lineTo(x, height);
				context.stroke();
			}
			for (let y = 0; y < height; y += 64) {
				context.beginPath();
				context.moveTo(0, y);
				context.lineTo(width, y);
				context.stroke();
			}
			break;
		}
		case "drips": {
			const random = mulberry32(31);
			for (let x = 20; x < width; x += 54) {
				const length = 40 + random() * 190;
				context.beginPath();
				context.roundRect(x, 0, 12, length, 6);
				context.fill();
				context.beginPath();
				context.arc(x + 6, length, 8, 0, Math.PI * 2);
				context.fill();
			}
			break;
		}
		default:
			break;
	}
	context.restore();

	// Printed band with the genre name, repeated so it reads from any angle.
	const bandTop = 196;
	const bandHeight = 92;
	context.fillStyle = style.material === "toon" ? "#fffaf0" : "#f6e7c6";
	context.fillRect(0, bandTop, width, bandHeight);
	context.fillStyle = "rgba(0,0,0,.28)";
	context.fillRect(0, bandTop - 3, width, 3);
	context.fillRect(0, bandTop + bandHeight, width, 3);

	context.fillStyle = "#17110c";
	context.textAlign = "center";
	context.textBaseline = "middle";
	const label = style.label.toUpperCase();
	// The lathe's UV seam faces the camera, so half the labels straddle x=0
	// and are drawn twice (at x=0 and x=width) to wrap without a cut.
	context.font = "700 100px Inter, system-ui, sans-serif";
	const measured = context.measureText(label).width || 1;
	const fontSize = Math.min(52, (width * 0.42 * 100) / measured);
	context.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
	for (const x of [0, width / 2, width]) {
		context.fillText(label, x, bandTop + bandHeight / 2 + 2);
	}

	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;
	texture.wrapS = THREE.RepeatWrapping;
	texture.wrapT = THREE.ClampToEdgeWrapping;
	return texture;
}

function createBucketMaterial(
	style: GenreStyle,
	map: THREE.Texture | undefined,
) {
	switch (style.material) {
		case "toon":
			return new THREE.MeshToonMaterial({ map, gradientMap: getGradientMap() });
		case "wet":
			return new THREE.MeshPhysicalMaterial({
				map,
				roughness: 0.2,
				metalness: 0.05,
				clearcoat: 1,
				clearcoatRoughness: 0.05,
				sheen: 0.5,
				sheenColor: new THREE.Color(style.accent),
				emissive: new THREE.Color(style.emissive),
				emissiveIntensity: style.emissiveIntensity * 0.5,
			});
		case "metal":
			return new THREE.MeshStandardMaterial({
				map,
				roughness: 0.24,
				metalness: 0.78,
				emissive: new THREE.Color(style.emissive),
				emissiveIntensity: style.emissiveIntensity * 0.55,
			});
		case "matte":
			return new THREE.MeshStandardMaterial({
				map,
				roughness: 0.92,
				metalness: 0.02,
			});
		default:
			return new THREE.MeshStandardMaterial({
				map,
				roughness: 0.44,
				metalness: 0.08,
			});
	}
}

function radialTexture(stops: Array<[number, string]>) {
	const size = 256;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const context = canvas.getContext("2d");
	if (!context) return undefined;
	const gradient = context.createRadialGradient(
		size / 2,
		size / 2,
		0,
		size / 2,
		size / 2,
		size / 2,
	);
	for (const [offset, color] of stops) gradient.addColorStop(offset, color);
	context.fillStyle = gradient;
	context.fillRect(0, 0, size, size);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

function heartGeometry() {
	const shape = new THREE.Shape();
	shape.moveTo(0, 0.3);
	shape.bezierCurveTo(0, 0.46, -0.28, 0.58, -0.38, 0.32);
	shape.bezierCurveTo(-0.52, 0, -0.16, -0.24, 0, -0.46);
	shape.bezierCurveTo(0.16, -0.24, 0.52, 0, 0.38, 0.32);
	shape.bezierCurveTo(0.28, 0.58, 0, 0.46, 0, 0.3);
	return new THREE.ExtrudeGeometry(shape, {
		depth: 0.12,
		bevelEnabled: true,
		bevelSize: 0.03,
		bevelThickness: 0.03,
		bevelSegments: 2,
		curveSegments: 10,
	});
}

function starGeometry() {
	const shape = new THREE.Shape();
	const points = 8;
	for (let i = 0; i < points * 2; i++) {
		const radius = i % 2 === 0 ? 0.34 : 0.1;
		const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
		const x = Math.cos(angle) * radius;
		const y = Math.sin(angle) * radius;
		if (i === 0) shape.moveTo(x, y);
		else shape.lineTo(x, y);
	}
	shape.closePath();
	return new THREE.ExtrudeGeometry(shape, {
		depth: 0.04,
		bevelEnabled: false,
	});
}

function buildBucket(style: GenreStyle) {
	const group = new THREE.Group();
	const ticks: Tick[] = [];

	const texture = createBucketTexture(style);
	const material = createBucketMaterial(style, texture);
	const shellGeometry = new THREE.LatheGeometry(BUCKET_PROFILE, 96);
	mapHeightToUv(shellGeometry);
	const shell = new THREE.Mesh(shellGeometry, material);
	group.add(shell);

	if (style.outline) {
		const outline = new THREE.Mesh(
			shellGeometry.clone(),
			new THREE.MeshBasicMaterial({
				color: "#0b0b14",
				side: THREE.BackSide,
			}),
		);
		outline.scale.setScalar(1.055);
		group.add(outline);
	}

	// Close the open lathe so the hollow interior never shows through.
	const interior = new THREE.Mesh(
		new THREE.CircleGeometry(0.775, 48),
		new THREE.MeshStandardMaterial({ color: "#100c10", roughness: 0.9 }),
	);
	interior.rotation.x = -Math.PI / 2;
	interior.position.y = 0.795;
	group.add(interior);

	const rimMaterial = new THREE.MeshStandardMaterial({
		color: style.accent,
		roughness: 0.32,
		metalness: 0.35,
		emissive: new THREE.Color(style.emissive),
		emissiveIntensity: style.emissiveIntensity,
	});
	const rim = new THREE.Mesh(
		new THREE.TorusGeometry(0.775, 0.05, 14, 72),
		rimMaterial,
	);
	rim.rotation.x = Math.PI / 2;
	rim.position.y = 0.8;
	group.add(rim);

	const base = new THREE.Mesh(
		new THREE.CylinderGeometry(0.48, 0.46, 0.07, 48),
		new THREE.MeshStandardMaterial({
			color: new THREE.Color(style.paper).multiplyScalar(0.6),
			roughness: 0.6,
			metalness: 0.15,
		}),
	);
	base.position.y = -0.88;
	group.add(base);

	const kernelMaterial =
		style.material === "toon"
			? new THREE.MeshToonMaterial({
					color: style.popcorn,
					gradientMap: getGradientMap(),
				})
			: new THREE.MeshStandardMaterial({
					color: style.popcorn,
					roughness: 0.78,
					metalness: 0.02,
				});
	const kernelShadowMaterial =
		style.material === "toon"
			? new THREE.MeshToonMaterial({
					color: "#e6b878",
					gradientMap: getGradientMap(),
				})
			: new THREE.MeshStandardMaterial({
					color: "#e2b167",
					roughness: 0.9,
				});

	const kernels = new THREE.Group();
	const kernelGeometry = new THREE.IcosahedronGeometry(0.19, 1);
	const kernelCount = 44;
	for (let i = 0; i < kernelCount; i++) {
		const angle = i * 2.39996;
		const radial = Math.sqrt((i + 0.6) / kernelCount) * 0.68;
		const kernel = new THREE.Mesh(
			kernelGeometry,
			i % 5 === 0 ? kernelShadowMaterial : kernelMaterial,
		);
		kernel.position.set(
			Math.cos(angle) * radial,
			0.84 + (1 - radial / 0.68) * 0.16 + (i % 3) * 0.035,
			Math.sin(angle) * radial,
		);
		kernel.scale.set(
			0.86 + (i % 3) * 0.08,
			0.74 + (i % 2) * 0.16,
			0.8 + (i % 4) * 0.05,
		);
		kernel.rotation.set(angle * 0.3, angle, angle * 0.18);
		kernels.add(kernel);
	}
	group.add(kernels);

	// Genre-specific flourish.
	if (style.extra === "drips") {
		const dripMaterial = new THREE.MeshPhysicalMaterial({
			color: style.accent,
			roughness: 0.12,
			metalness: 0.1,
			clearcoat: 1,
			clearcoatRoughness: 0.04,
			emissive: new THREE.Color(style.emissive),
			emissiveIntensity: 0.55,
			transparent: true,
			opacity: 0.95,
		});
		const dripGeometry = new THREE.CapsuleGeometry(0.026, 0.22, 4, 10);
		const drips: Array<{
			mesh: THREE.Mesh;
			speed: number;
			offset: number;
		}> = [];
		for (let i = 0; i < 9; i++) {
			const angle = (i / 9) * Math.PI * 2 + 0.4;
			const mesh = new THREE.Mesh(dripGeometry, dripMaterial);
			mesh.position.set(Math.cos(angle) * 0.772, 0.7, Math.sin(angle) * 0.772);
			group.add(mesh);
			drips.push({ mesh, speed: 0.11 + (i % 3) * 0.04, offset: i * 0.37 });
		}
		ticks.push((time) => {
			for (const drip of drips) {
				const progress = (time * drip.speed + drip.offset) % 1;
				const stretch = 0.4 + progress * 1.1;
				drip.mesh.scale.set(1, stretch, 1);
				drip.mesh.position.y = 0.79 - (0.22 * stretch + 0.052) / 2;
			}
		});
	}

	if (style.extra === "hearts") {
		const heartMaterial = new THREE.MeshStandardMaterial({
			color: style.accent,
			roughness: 0.3,
			metalness: 0.1,
			emissive: new THREE.Color(style.emissive),
			emissiveIntensity: 0.5,
		});
		const geometry = heartGeometry();
		const hearts: Array<{ mesh: THREE.Mesh; phase: number; radius: number }> =
			[];
		for (let i = 0; i < 6; i++) {
			const mesh = new THREE.Mesh(geometry, heartMaterial);
			const phase = (i / 6) * Math.PI * 2;
			mesh.scale.setScalar(0.34);
			hearts.push({ mesh, phase, radius: 0.95 + (i % 2) * 0.1 });
			group.add(mesh);
		}
		ticks.push((time) => {
			for (const heart of hearts) {
				const angle = heart.phase + time * 0.5;
				heart.mesh.position.set(
					Math.cos(angle) * heart.radius,
					0.35 + Math.sin(time * 1.4 + heart.phase) * 0.28,
					Math.sin(angle) * heart.radius,
				);
				heart.mesh.rotation.set(0, -angle + Math.PI / 2, Math.sin(time) * 0.2);
			}
		});
	}

	if (style.extra === "sparks") {
		const sparkMaterial = new THREE.MeshBasicMaterial({
			color: style.accent,
			transparent: true,
			opacity: 0.85,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
		});
		const sparkGeometry = new THREE.OctahedronGeometry(0.045, 0);
		const sparks: Array<{ mesh: THREE.Mesh; phase: number; radius: number }> =
			[];
		for (let i = 0; i < 16; i++) {
			const mesh = new THREE.Mesh(sparkGeometry, sparkMaterial);
			sparks.push({
				mesh,
				phase: (i / 16) * Math.PI * 2,
				radius: 0.85 + (i % 4) * 0.09,
			});
			group.add(mesh);
		}
		ticks.push((time) => {
			for (const spark of sparks) {
				const angle = spark.phase + time * 0.65;
				spark.mesh.position.set(
					Math.cos(angle) * spark.radius,
					0.1 + Math.sin(time * 1.1 + spark.phase * 2) * 0.72,
					Math.sin(angle) * spark.radius,
				);
				spark.mesh.rotation.set(time * 0.8, angle, time * 0.5);
				const pulse = 0.7 + Math.sin(time * 3 + spark.phase) * 0.3;
				spark.mesh.scale.setScalar(pulse);
			}
		});
	}

	if (style.extra === "stars") {
		const starMaterial = new THREE.MeshBasicMaterial({
			color: style.accent,
			transparent: true,
			opacity: 0.9,
		});
		const geometry = starGeometry();
		const stars: Array<{ mesh: THREE.Mesh; phase: number }> = [];
		for (let i = 0; i < 7; i++) {
			const mesh = new THREE.Mesh(geometry, starMaterial);
			const phase = (i / 7) * Math.PI * 2;
			mesh.scale.setScalar(0.6);
			stars.push({ mesh, phase });
			group.add(mesh);
		}
		ticks.push((time) => {
			for (const star of stars) {
				const angle = star.phase + time * 0.32;
				star.mesh.position.set(
					Math.cos(angle) * 1.02,
					0.55 + Math.sin(time * 0.9 + star.phase) * 0.34,
					Math.sin(angle) * 1.02,
				);
				star.mesh.rotation.set(0, -angle, 0);
			}
		});
	}

	return { group, ticks };
}

function disposeMaterial(material: THREE.Material) {
	const map = (material as THREE.MeshStandardMaterial).map;
	if (map) map.dispose();
	material.dispose();
}

function disposeObject(object: THREE.Object3D) {
	object.traverse((child) => {
		if (!(child instanceof THREE.Mesh)) return;
		child.geometry.dispose();
		const materials = Array.isArray(child.material)
			? child.material
			: [child.material];
		for (const material of materials) {
			if (material === undefined) continue;
			disposeMaterial(material);
		}
	});
}

export function PopcornBucket({ category }: { category: string }) {
	const hostRef = useRef<HTMLDivElement>(null);
	const stateRef = useRef<SceneState | null>(null);
	const [status, setStatus] = useState<"loading" | "webgl" | "fallback">(
		"loading",
	);

	useEffect(() => {
		const host = hostRef.current;
		if (!host) return;

		let renderer: THREE.WebGLRenderer;
		try {
			renderer = new THREE.WebGLRenderer({
				alpha: true,
				antialias: true,
				powerPreference: "low-power",
			});
		} catch {
			setStatus("fallback");
			return;
		}

		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.toneMapping = THREE.ACESFilmicToneMapping;
		renderer.toneMappingExposure = 1.05;
		renderer.setClearColor(0x000000, 0);
		renderer.domElement.style.position = "absolute";
		renderer.domElement.style.inset = "0";
		renderer.domElement.style.width = "100%";
		renderer.domElement.style.height = "100%";
		renderer.domElement.setAttribute("role", "img");
		host.appendChild(renderer.domElement);

		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
		camera.position.set(0, 2.5, 4.4);
		camera.lookAt(0, 0.18, 0);

		const pmrem = new THREE.PMREMGenerator(renderer);
		const room = new RoomEnvironment();
		const environment = pmrem.fromScene(room, 0.05).texture;
		scene.environment = environment;
		scene.environmentIntensity = 0.32;
		room.dispose();
		pmrem.dispose();

		scene.add(new THREE.HemisphereLight(0xfff2da, 0x1a1420, 1.1));
		const keyLight = new THREE.DirectionalLight(0xffe9c6, 2.6);
		keyLight.position.set(-3.2, 4.4, 3.6);
		scene.add(keyLight);
		const fillLight = new THREE.DirectionalLight(0x9fb6ff, 0.9);
		fillLight.position.set(3.4, 1.4, 2.6);
		scene.add(fillLight);
		const rimLight = new THREE.PointLight(0xffffff, 16, 9, 2);
		rimLight.position.set(2.1, 1.3, -1.9);
		scene.add(rimLight);
		const accentLight = new THREE.PointLight(0xffffff, 8, 7, 2);
		accentLight.position.set(-1.9, -0.6, 1.6);
		scene.add(accentLight);

		const glowTexture = radialTexture([
			[0, "rgba(255,255,255,.55)"],
			[0.45, "rgba(255,255,255,.16)"],
			[1, "rgba(255,255,255,0)"],
		]);
		const glow = new THREE.Mesh(
			new THREE.PlaneGeometry(3.4, 3.4),
			new THREE.MeshBasicMaterial({
				map: glowTexture,
				transparent: true,
				opacity: 0.28,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
			}),
		);
		glow.position.set(0, 0.05, -1.5);
		scene.add(glow);

		const shadowTexture = radialTexture([
			[0, "rgba(0,0,0,.85)"],
			[0.55, "rgba(0,0,0,.4)"],
			[1, "rgba(0,0,0,0)"],
		]);
		const shadow = new THREE.Mesh(
			new THREE.PlaneGeometry(2.9, 2.9),
			new THREE.MeshBasicMaterial({
				map: shadowTexture,
				transparent: true,
				opacity: 0.75,
				depthWrite: false,
			}),
		);
		shadow.rotation.x = -Math.PI / 2;
		shadow.position.y = -0.92;
		shadow.scale.set(1.1, 1.1, 1);
		scene.add(shadow);

		const tilt = new THREE.Group();
		const spinner = new THREE.Group();
		tilt.add(spinner);
		scene.add(tilt);

		const state: SceneState = {
			scene,
			camera,
			renderer,
			tilt,
			spinner,
			rimLight,
			accentLight,
			environment,
			ticks: [],
			reduced,
			visible: true,
			appearAt: performance.now(),
			pointer: { x: 0, y: 0, targetX: 0, targetY: 0 },
		};
		stateRef.current = state;
		setStatus("webgl");

		const resize = () => {
			const width = host.clientWidth;
			const height = host.clientHeight;
			if (!width || !height) return;
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
			renderer.setSize(width, height, false);
		};
		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(host);
		resize();

		const intersectionObserver = new IntersectionObserver(
			([entry]) => {
				state.visible = entry?.isIntersecting ?? true;
			},
			{ rootMargin: "120px" },
		);
		intersectionObserver.observe(host);

		const handlePointer = (event: PointerEvent) => {
			if (state.reduced) return;
			const bounds = host.getBoundingClientRect();
			state.pointer.targetX =
				(event.clientX - bounds.left) / bounds.width - 0.5;
			state.pointer.targetY =
				(event.clientY - bounds.top) / bounds.height - 0.5;
		};
		const resetPointer = () => {
			state.pointer.targetX = 0;
			state.pointer.targetY = 0;
		};
		host.addEventListener("pointermove", handlePointer);
		host.addEventListener("pointerleave", resetPointer);

		const clock = new THREE.Timer();
		let frame = 0;
		const animate = () => {
			frame = window.requestAnimationFrame(animate);
			if (!state.visible) return;

      clock.update();
			const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsed();
			const appear = Math.min(1, (performance.now() - state.appearAt) / 620);
			const eased = 1 - (1 - appear) ** 3;
			spinner.scale.setScalar(0.86 + eased * 0.14);
			spinner.position.y = (1 - eased) * -0.14;

			const follow = state.reduced ? 1 : 0.07;
			state.pointer.x += (state.pointer.targetX - state.pointer.x) * follow;
			state.pointer.y += (state.pointer.targetY - state.pointer.y) * follow;
			tilt.rotation.y = state.pointer.x * 0.55;
			tilt.rotation.x = state.pointer.y * 0.32;

			if (!state.reduced) {
				spinner.rotation.y += delta * 0.42;
				tilt.position.y = Math.sin(time * 0.9) * 0.035;
			}

			for (const tick of state.ticks) tick(time, delta);
			renderer.render(scene, camera);
		};
		animate();

		return () => {
			window.cancelAnimationFrame(frame);
			resizeObserver.disconnect();
			intersectionObserver.disconnect();
			host.removeEventListener("pointermove", handlePointer);
			host.removeEventListener("pointerleave", resetPointer);
			disposeObject(spinner);
			state.ticks = [];
			glowTexture?.dispose();
			shadowTexture?.dispose();
			glow.geometry.dispose();
			disposeMaterial(glow.material as THREE.Material);
			shadow.geometry.dispose();
			disposeMaterial(shadow.material as THREE.Material);
			environment.dispose();
			renderer.dispose();
			renderer.domElement.remove();
			stateRef.current = null;
		};
	}, []);

	// Rebuild the object language whenever the chosen genre changes.
	useEffect(() => {
		const state = stateRef.current;
		if (!state) return;

		for (const child of [...state.spinner.children]) {
			state.spinner.remove(child);
			disposeObject(child);
		}

		const current = resolveGenreStyle(category);
		const { group, ticks } = buildBucket(current);
		state.spinner.add(group);
		state.ticks = ticks;
		state.appearAt = performance.now();

		const accent = new THREE.Color(current.accent);
		const emissive = new THREE.Color(current.emissive);
		state.rimLight.color.copy(accent);
		state.rimLight.intensity = 10 + current.emissiveIntensity * 40;
		state.accentLight.color.copy(emissive);
		state.accentLight.intensity = 5 + current.emissiveIntensity * 30;

		if (current.key === "terror") {
			state.ticks.push((time) => {
				state.rimLight.intensity =
					9 + Math.abs(Math.sin(time * 5.5)) * 9 + Math.random() * 2.5;
			});
		}

		state.renderer.domElement.setAttribute(
			"aria-label",
			`Balde de pipoca em 3D estilizado como ${current.label}`,
		);
	}, [category]);

	return (
		<div className="relative size-full touch-pan-y" ref={hostRef}>
			{status !== "webgl" && (
				<div className="absolute inset-0">
					<PopcornBucketArt category={category} />
				</div>
			)}
		</div>
	);
}
