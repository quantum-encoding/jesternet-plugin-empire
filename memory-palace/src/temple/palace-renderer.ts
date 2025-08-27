/*
 * The Temple - 3D Visualization of the Knowledge Palace
 * Where the Mind takes physical form
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Text } from 'three/examples/jsm/geometries/TextGeometry';
import { KnowledgeCluster, SimilarityResult } from '../bridge/rag-connector';

interface KnowledgeNode {
    id: string;
    position: THREE.Vector3;
    mesh: THREE.Mesh;
    connections: Set<string>;
    cluster?: string;
    embedding: number[];
    title: string;
}

interface SemanticRoom {
    id: string;
    group: THREE.Group;
    nodes: Set<string>;
    theme: string;
    color: THREE.Color;
    boundingBox: THREE.Box3;
}

export class PalaceRenderer {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private controls: OrbitControls;
    
    private nodes: Map<string, KnowledgeNode> = new Map();
    private rooms: Map<string, SemanticRoom> = new Map();
    private connections: THREE.Group;
    private particles: THREE.Points;
    
    // Animation state
    private clock: THREE.Clock;
    private animationMixers: THREE.AnimationMixer[] = [];
    
    // Interaction state
    private raycaster: THREE.Raycaster;
    private mouse: THREE.Vector2;
    private selectedNode: KnowledgeNode | null = null;
    private hoveredNode: KnowledgeNode | null = null;
    
    constructor(container: HTMLElement) {
        this.initializeScene(container);
        this.setupLighting();
        this.setupInteraction();
        this.animate();
    }
    
    /**
     * Initialize Three.js scene
     */
    private initializeScene(container: HTMLElement) {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);
        this.scene.fog = new THREE.Fog(0x0a0a0f, 10, 100);
        
        // Camera setup
        const aspect = container.clientWidth / container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
        this.camera.position.set(0, 10, 30);
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);
        
        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 100;
        
        // Groups
        this.connections = new THREE.Group();
        this.scene.add(this.connections);
        
        // Clock for animations
        this.clock = new THREE.Clock();
        
        // Handle resize
        window.addEventListener('resize', () => this.onWindowResize(container));
    }
    
    /**
     * Setup lighting for the palace
     */
    private setupLighting() {
        // Ambient light for base visibility
        const ambient = new THREE.AmbientLight(0x404050, 0.5);
        this.scene.add(ambient);
        
        // Directional light for shadows
        const directional = new THREE.DirectionalLight(0xffffff, 0.8);
        directional.position.set(10, 20, 10);
        directional.castShadow = true;
        directional.shadow.camera.near = 0.1;
        directional.shadow.camera.far = 100;
        directional.shadow.camera.left = -50;
        directional.shadow.camera.right = 50;
        directional.shadow.camera.top = 50;
        directional.shadow.camera.bottom = -50;
        this.scene.add(directional);
        
        // Point lights for node glow effects
        const colors = [0x00ff88, 0x0088ff, 0xff0088];
        colors.forEach((color, i) => {
            const light = new THREE.PointLight(color, 1, 20);
            light.position.set(
                Math.cos(i * Math.PI * 2 / 3) * 20,
                5,
                Math.sin(i * Math.PI * 2 / 3) * 20
            );
            this.scene.add(light);
        });
    }
    
    /**
     * Setup interaction handlers
     */
    private setupInteraction() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.renderer.domElement.addEventListener('click', (e) => this.onMouseClick(e));
        this.renderer.domElement.addEventListener('dblclick', (e) => this.onDoubleClick(e));
    }
    
    /**
     * Add a knowledge node to the palace
     */
    addNode(id: string, title: string, embedding: number[], position?: THREE.Vector3): KnowledgeNode {
        // Create node geometry
        const geometry = new THREE.SphereGeometry(0.5, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: this.getColorFromEmbedding(embedding),
            emissive: 0x112244,
            emissiveIntensity: 0.2,
            transparent: true,
            opacity: 0.9
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Position based on embedding or provided position
        const nodePosition = position || this.embedToPosition(embedding);
        mesh.position.copy(nodePosition);
        
        // Create node object
        const node: KnowledgeNode = {
            id,
            position: nodePosition,
            mesh,
            connections: new Set(),
            embedding,
            title
        };
        
        // Add to scene and storage
        this.scene.add(mesh);
        this.nodes.set(id, node);
        
        // Add floating label
        this.addLabel(node);
        
        // Animate entrance
        this.animateNodeEntrance(node);
        
        return node;
    }
    
    /**
     * Create a semantic room (cluster of related nodes)
     */
    createSemanticRoom(cluster: KnowledgeCluster): SemanticRoom {
        const group = new THREE.Group();
        const color = new THREE.Color().setHSL(Math.random(), 0.7, 0.5);
        
        // Calculate room boundaries
        const positions: THREE.Vector3[] = [];
        cluster.notes.forEach(noteId => {
            const node = this.nodes.get(noteId);
            if (node) {
                positions.push(node.position);
                node.cluster = cluster.id;
            }
        });
        
        if (positions.length === 0) return null;
        
        // Create bounding box
        const boundingBox = new THREE.Box3().setFromPoints(positions);
        const center = new THREE.Vector3();
        const size = new THREE.Vector3();
        boundingBox.getCenter(center);
        boundingBox.getSize(size);
        
        // Create translucent room walls
        const roomGeometry = new THREE.BoxGeometry(
            size.x + 4,
            size.y + 4,
            size.z + 4
        );
        const roomMaterial = new THREE.MeshPhongMaterial({
            color: color,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const roomMesh = new THREE.Mesh(roomGeometry, roomMaterial);
        roomMesh.position.copy(center);
        group.add(roomMesh);
        
        // Create room floor
        const floorGeometry = new THREE.PlaneGeometry(size.x + 4, size.z + 4);
        const floorMaterial = new THREE.MeshPhongMaterial({
            color: color,
            transparent: true,
            opacity: 0.2
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(center.x, center.y - size.y / 2 - 2, center.z);
        floor.receiveShadow = true;
        group.add(floor);
        
        // Create room
        const room: SemanticRoom = {
            id: cluster.id,
            group,
            nodes: new Set(cluster.notes),
            theme: cluster.theme,
            color,
            boundingBox
        };
        
        // Add to scene
        this.scene.add(group);
        this.rooms.set(cluster.id, room);
        
        // Animate room formation
        this.animateRoomFormation(room);
        
        return room;
    }
    
    /**
     * Create connection between nodes
     */
    createConnection(nodeId1: string, nodeId2: string, strength: number = 1): void {
        const node1 = this.nodes.get(nodeId1);
        const node2 = this.nodes.get(nodeId2);
        
        if (!node1 || !node2) return;
        
        // Create connection line
        const geometry = new THREE.BufferGeometry().setFromPoints([
            node1.position,
            node2.position
        ]);
        
        const material = new THREE.LineBasicMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: Math.min(strength, 1) * 0.3,
            linewidth: strength
        });
        
        const line = new THREE.Line(geometry, material);
        this.connections.add(line);
        
        // Update node connections
        node1.connections.add(nodeId2);
        node2.connections.add(nodeId1);
        
        // Animate connection creation
        this.animateConnectionCreation(line);
    }
    
    /**
     * Convert embedding to 3D position using dimensionality reduction
     */
    private embedToPosition(embedding: number[]): THREE.Vector3 {
        // Simplified PCA-like projection to 3D
        // In production, use proper UMAP or t-SNE
        const x = embedding.slice(0, 100).reduce((a, b) => a + b, 0) / 10;
        const y = embedding.slice(100, 200).reduce((a, b) => a + b, 0) / 10;
        const z = embedding.slice(200, 300).reduce((a, b) => a + b, 0) / 10;
        
        return new THREE.Vector3(x, y, z);
    }
    
    /**
     * Get color from embedding characteristics
     */
    private getColorFromEmbedding(embedding: number[]): THREE.Color {
        const hue = (embedding[0] + 1) / 2; // Normalize to 0-1
        const saturation = 0.7;
        const lightness = 0.5;
        return new THREE.Color().setHSL(hue, saturation, lightness);
    }
    
    /**
     * Add floating label to node
     */
    private addLabel(node: KnowledgeNode): void {
        // Create sprite with text
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.7)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = '24px Arial';
        context.fillStyle = 'white';
        context.textAlign = 'center';
        context.fillText(node.title.substring(0, 20), canvas.width / 2, canvas.height / 2);
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true 
        });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(2, 0.5, 1);
        sprite.position.copy(node.position);
        sprite.position.y += 1;
        
        this.scene.add(sprite);
    }
    
    /**
     * Animate node entrance
     */
    private animateNodeEntrance(node: KnowledgeNode): void {
        node.mesh.scale.set(0, 0, 0);
        const targetScale = 1;
        
        const animate = () => {
            if (node.mesh.scale.x < targetScale) {
                node.mesh.scale.multiplyScalar(1.1);
                requestAnimationFrame(animate);
            } else {
                node.mesh.scale.set(targetScale, targetScale, targetScale);
            }
        };
        animate();
    }
    
    /**
     * Animate room formation
     */
    private animateRoomFormation(room: SemanticRoom): void {
        room.group.scale.set(0, 0, 0);
        const targetScale = 1;
        
        const animate = () => {
            if (room.group.scale.x < targetScale) {
                room.group.scale.multiplyScalar(1.05);
                requestAnimationFrame(animate);
            } else {
                room.group.scale.set(targetScale, targetScale, targetScale);
            }
        };
        animate();
    }
    
    /**
     * Animate connection creation
     */
    private animateConnectionCreation(line: THREE.Line): void {
        const material = line.material as THREE.LineBasicMaterial;
        const targetOpacity = material.opacity;
        material.opacity = 0;
        
        const animate = () => {
            if (material.opacity < targetOpacity) {
                material.opacity += 0.02;
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
    
    /**
     * Main animation loop
     */
    private animate(): void {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        
        // Update controls
        this.controls.update();
        
        // Rotate nodes slightly
        this.nodes.forEach(node => {
            node.mesh.rotation.y += 0.001;
        });
        
        // Update animations
        this.animationMixers.forEach(mixer => mixer.update(delta));
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }
    
    /**
     * Mouse move handler
     */
    private onMouseMove(event: MouseEvent): void {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Update raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Check for hover
        const intersects = this.raycaster.intersectObjects(
            Array.from(this.nodes.values()).map(n => n.mesh)
        );
        
        if (intersects.length > 0) {
            const mesh = intersects[0].object as THREE.Mesh;
            const node = Array.from(this.nodes.values()).find(n => n.mesh === mesh);
            
            if (node && node !== this.hoveredNode) {
                this.onNodeHover(node);
            }
        } else if (this.hoveredNode) {
            this.onNodeUnhover();
        }
    }
    
    /**
     * Mouse click handler
     */
    private onMouseClick(event: MouseEvent): void {
        if (this.hoveredNode) {
            this.selectNode(this.hoveredNode);
        }
    }
    
    /**
     * Double click handler - focus on node
     */
    private onDoubleClick(event: MouseEvent): void {
        if (this.hoveredNode) {
            this.focusOnNode(this.hoveredNode);
        }
    }
    
    /**
     * Node hover effect
     */
    private onNodeHover(node: KnowledgeNode): void {
        this.hoveredNode = node;
        const material = node.mesh.material as THREE.MeshPhongMaterial;
        material.emissiveIntensity = 0.5;
        document.body.style.cursor = 'pointer';
    }
    
    /**
     * Node unhover effect
     */
    private onNodeUnhover(): void {
        if (this.hoveredNode) {
            const material = this.hoveredNode.mesh.material as THREE.MeshPhongMaterial;
            material.emissiveIntensity = 0.2;
        }
        this.hoveredNode = null;
        document.body.style.cursor = 'default';
    }
    
    /**
     * Select a node
     */
    private selectNode(node: KnowledgeNode): void {
        // Deselect previous
        if (this.selectedNode) {
            const material = this.selectedNode.mesh.material as THREE.MeshPhongMaterial;
            material.emissive = new THREE.Color(0x112244);
        }
        
        // Select new
        this.selectedNode = node;
        const material = node.mesh.material as THREE.MeshPhongMaterial;
        material.emissive = new THREE.Color(0x44ff44);
        
        // Emit event
        this.onNodeSelected(node);
    }
    
    /**
     * Focus camera on node
     */
    private focusOnNode(node: KnowledgeNode): void {
        const targetPosition = node.position.clone();
        targetPosition.z += 5;
        
        // Animate camera movement
        const startPosition = this.camera.position.clone();
        const animationDuration = 1000;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / animationDuration, 1);
            
            this.camera.position.lerpVectors(startPosition, targetPosition, progress);
            this.camera.lookAt(node.position);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
    
    /**
     * Window resize handler
     */
    private onWindowResize(container: HTMLElement): void {
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }
    
    /**
     * Callback when node is selected
     */
    protected onNodeSelected(node: KnowledgeNode): void {
        // Override in subclass
        console.log('Node selected:', node.title);
    }
    
    /**
     * Time travel - show knowledge state at specific time
     */
    showTimeState(timestamp: number): void {
        // Filter nodes by timestamp
        this.nodes.forEach((node, id) => {
            // Show/hide based on creation time
            // This would need timestamp data from RAG
            node.mesh.visible = true; // Placeholder
        });
    }
    
    /**
     * Cleanup
     */
    destroy(): void {
        this.renderer.dispose();
        this.scene.clear();
    }
}