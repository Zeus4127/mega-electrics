import{InstancedBufferGeometry as vn,Float32BufferAttribute as Dt,InstancedInterleavedBuffer as it,InterleavedBufferAttribute as ye,WireframeGeometry as gn,Box3 as dt,Sphere as qt,Vector3 as I,ShaderMaterial as Oe,ShaderLib as Ie,UniformsUtils as Kt,Vector2 as Re,UniformsLib as ke,Mesh as N,Vector4 as we,Line3 as Sn,Matrix4 as Mn,MathUtils as bn,WebGLRenderer as En,Color as ft,SRGBColorSpace as Xt,Scene as Pt,PerspectiveCamera as Ut,OrthographicCamera as An,MeshBasicMaterial as se,PlaneGeometry as Wt,MeshStandardMaterial as Ft,Shape as zn,ExtrudeGeometry as _n,HemisphereLight as Ln,DirectionalLight as Cn,CylinderGeometry as Ye,SphereGeometry as Bn,Group as Qe,AdditiveBlending as Je,Sprite as Tt,SpriteMaterial as Ot,RingGeometry as Ze,OctahedronGeometry as Dn,TextureLoader as Pn,NoColorSpace as Un,LinearFilter as It,CanvasTexture as Wn,Raycaster as Fn}from"./three.module-BSwTHy4A.js";const Rt=new dt,Pe=new I;class st extends vn{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const o=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],s=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],f=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(f),this.setAttribute("position",new Dt(o,3)),this.setAttribute("uv",new Dt(s,2))}applyMatrix4(o){const s=this.attributes.instanceStart,f=this.attributes.instanceEnd;return s!==void 0&&(s.applyMatrix4(o),f.applyMatrix4(o),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(o){let s;o instanceof Float32Array?s=o:Array.isArray(o)&&(s=new Float32Array(o));const f=new it(s,6,1);return this.setAttribute("instanceStart",new ye(f,3,0)),this.setAttribute("instanceEnd",new ye(f,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(o){let s;o instanceof Float32Array?s=o:Array.isArray(o)&&(s=new Float32Array(o));const f=new it(s,6,1);return this.setAttribute("instanceColorStart",new ye(f,3,0)),this.setAttribute("instanceColorEnd",new ye(f,3,3)),this}fromWireframeGeometry(o){return this.setPositions(o.attributes.position.array),this}fromEdgesGeometry(o){return this.setPositions(o.attributes.position.array),this}fromMesh(o){return this.fromWireframeGeometry(new gn(o.geometry)),this}fromLineSegments(o){const s=o.geometry;return this.setPositions(s.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new dt);const o=this.attributes.instanceStart,s=this.attributes.instanceEnd;o!==void 0&&s!==void 0&&(this.boundingBox.setFromBufferAttribute(o),Rt.setFromBufferAttribute(s),this.boundingBox.union(Rt))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qt),this.boundingBox===null&&this.computeBoundingBox();const o=this.attributes.instanceStart,s=this.attributes.instanceEnd;if(o!==void 0&&s!==void 0){const f=this.boundingSphere.center;this.boundingBox.getCenter(f);let v=0;for(let E=0,S=o.count;E<S;E++)Pe.fromBufferAttribute(o,E),v=Math.max(v,f.distanceToSquared(Pe)),Pe.fromBufferAttribute(s,E),v=Math.max(v,f.distanceToSquared(Pe));this.boundingSphere.radius=Math.sqrt(v),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}}ke.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Re},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Ie.line={uniforms:Kt.merge([ke.common,ke.fog,ke.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class at extends Oe{constructor(o){super({type:"LineMaterial",uniforms:Kt.clone(Ie.line.uniforms),vertexShader:Ie.line.vertexShader,fragmentShader:Ie.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(o)}get color(){return this.uniforms.diffuse.value}set color(o){this.uniforms.diffuse.value=o}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(o){o===!0!==this.worldUnits&&(this.needsUpdate=!0),o===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(o){this.uniforms.linewidth&&(this.uniforms.linewidth.value=o)}get dashed(){return"USE_DASH"in this.defines}set dashed(o){o===!0!==this.dashed&&(this.needsUpdate=!0),o===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(o){this.uniforms.dashScale.value=o}get dashSize(){return this.uniforms.dashSize.value}set dashSize(o){this.uniforms.dashSize.value=o}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(o){this.uniforms.dashOffset.value=o}get gapSize(){return this.uniforms.gapSize.value}set gapSize(o){this.uniforms.gapSize.value=o}get opacity(){return this.uniforms.opacity.value}set opacity(o){this.uniforms&&(this.uniforms.opacity.value=o)}get resolution(){return this.uniforms.resolution.value}set resolution(o){this.uniforms.resolution.value.copy(o)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(o){this.defines&&(o===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),o===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}}const et=new we,kt=new I,Ht=new I,F=new we,T=new we,K=new we,tt=new I,nt=new Mn,O=new Sn,jt=new I,Ue=new dt,We=new qt,X=new we;let Q,ce;function Gt(d,o,s){return X.set(0,0,-o,1).applyMatrix4(d.projectionMatrix),X.multiplyScalar(1/X.w),X.x=ce/s.width,X.y=ce/s.height,X.applyMatrix4(d.projectionMatrixInverse),X.multiplyScalar(1/X.w),Math.abs(Math.max(X.x,X.y))}function Tn(d,o){const s=d.matrixWorld,f=d.geometry,v=f.attributes.instanceStart,E=f.attributes.instanceEnd,S=Math.min(f.instanceCount,v.count);for(let u=0,w=S;u<w;u++){O.start.fromBufferAttribute(v,u),O.end.fromBufferAttribute(E,u),O.applyMatrix4(s);const x=new I,M=new I;Q.distanceSqToSegment(O.start,O.end,M,x),M.distanceTo(x)<ce*.5&&o.push({point:M,pointOnLine:x,distance:Q.origin.distanceTo(M),object:d,face:null,faceIndex:u,uv:null,uv1:null})}}function On(d,o,s){const f=o.projectionMatrix,E=d.material.resolution,S=d.matrixWorld,u=d.geometry,w=u.attributes.instanceStart,x=u.attributes.instanceEnd,M=Math.min(u.instanceCount,w.count),A=-o.near;Q.at(1,K),K.w=1,K.applyMatrix4(o.matrixWorldInverse),K.applyMatrix4(f),K.multiplyScalar(1/K.w),K.x*=E.x/2,K.y*=E.y/2,K.z=0,tt.copy(K),nt.multiplyMatrices(o.matrixWorldInverse,S);for(let D=0,k=M;D<k;D++){if(F.fromBufferAttribute(w,D),T.fromBufferAttribute(x,D),F.w=1,T.w=1,F.applyMatrix4(nt),T.applyMatrix4(nt),F.z>A&&T.z>A)continue;if(F.z>A){const ee=F.z-T.z,V=(F.z-A)/ee;F.lerp(T,V)}else if(T.z>A){const ee=T.z-F.z,V=(T.z-A)/ee;T.lerp(F,V)}F.applyMatrix4(f),T.applyMatrix4(f),F.multiplyScalar(1/F.w),T.multiplyScalar(1/T.w),F.x*=E.x/2,F.y*=E.y/2,T.x*=E.x/2,T.y*=E.y/2,O.start.copy(F),O.start.z=0,O.end.copy(T),O.end.z=0;const ve=O.closestPointToPointParameter(tt,!0);O.at(ve,jt);const J=bn.lerp(F.z,T.z,ve),je=J>=-1&&J<=1,Ge=tt.distanceTo(jt)<ce*.5;if(je&&Ge){O.start.fromBufferAttribute(w,D),O.end.fromBufferAttribute(x,D),O.start.applyMatrix4(S),O.end.applyMatrix4(S);const ee=new I,V=new I;Q.distanceSqToSegment(O.start,O.end,V,ee),s.push({point:V,pointOnLine:ee,distance:Q.origin.distanceTo(V),object:d,face:null,faceIndex:D,uv:null,uv1:null})}}}class Nt extends N{constructor(o=new st,s=new at({color:Math.random()*16777215})){super(o,s),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const o=this.geometry,s=o.attributes.instanceStart,f=o.attributes.instanceEnd,v=new Float32Array(2*s.count);for(let S=0,u=0,w=s.count;S<w;S++,u+=2)kt.fromBufferAttribute(s,S),Ht.fromBufferAttribute(f,S),v[u]=u===0?0:v[u-1],v[u+1]=v[u]+kt.distanceTo(Ht);const E=new it(v,2,1);return o.setAttribute("instanceDistanceStart",new ye(E,1,0)),o.setAttribute("instanceDistanceEnd",new ye(E,1,1)),this}raycast(o,s){const f=this.material.worldUnits,v=o.camera;if(v===null&&!f&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),f===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;const E=o.params.Line2!==void 0&&o.params.Line2.threshold||0;Q=o.ray;const S=this.matrixWorld,u=this.geometry,w=this.material;ce=w.linewidth+E,u.boundingSphere===null&&u.computeBoundingSphere(),We.copy(u.boundingSphere).applyMatrix4(S);let x;if(f)x=ce*.5;else{const A=Math.max(v.near,We.distanceToPoint(Q.origin));x=Gt(v,A,w.resolution)}if(We.radius+=x,Q.intersectsSphere(We)===!1)return;u.boundingBox===null&&u.computeBoundingBox(),Ue.copy(u.boundingBox).applyMatrix4(S);let M;if(f)M=ce*.5;else{const A=Math.max(v.near,Ue.distanceToPoint(Q.origin));M=Gt(v,A,w.resolution)}Ue.expandByScalar(M),Q.intersectsBox(Ue)!==!1&&(f?Tn(this,s):On(this,v,s))}onBeforeRender(o){const s=this.material.uniforms;s&&s.resolution&&(o.getViewport(et),this.material.uniforms.resolution.value.set(et.z,et.w))}}const rt=147.5,lt=-31,ct=Math.cos(31*Math.PI/180),re={x0:-18.4291,y0:-14,x1:7.2859,y1:22,range:1.2,url:"media/map/field.webp"},In=(d,o)=>({x:(d-rt)*ct,y:o-lt}),Y=(d,o,s=0)=>{const f=In(d,o);return[f.x,s,-f.y]},ot=new ft("#0f1b38"),Vt=new ft("#fa842d"),xe=.16,Fe=1.32,le=12,Rn={all:{lon:149.6,lat:-31.4,span:14.2,polar:.8,az:.3,tall:{lon:148.6,lat:-31.6,span:12.6,az:.12}},QLD:{lon:151.2,lat:-27.2,span:6.6,polar:.74,az:.3,tall:{lon:150.9,lat:-27.15,span:6.7}},NSW:{lon:150.2,lat:-33,span:6.2,polar:.74,az:.3},VIC:{lon:145.1,lat:-37.6,span:4.8,polar:.74,az:.26}},ae=d=>Math.min(1,Math.max(0,d)),Te=d=>d<.5?4*d*d*d:1-(-2*d+2)**3/2,$t=`
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`,Yt=`
  uniform sampler2D uField;
  uniform vec4 uBounds;
  uniform vec3 uPins[${le}];
  uniform float uPinW[${le}];
  uniform vec3 uFocus;      // QLD, NSW, VIC highlight 0..1
  uniform vec3 uFog;        // colour
  uniform vec2 uFogRange;   // near, far (distance from the camera)
  uniform vec3 uKey;        // key light centre on the ground
  uniform float uKeyR;
  uniform float uCosLat;
  uniform float uLon0;
  uniform float uLat0;
  varying vec3 vWorld;

  vec3 fieldAt(vec2 m) {
    vec2 uv = (m - uBounds.xy) / (uBounds.zw - uBounds.xy);
    return texture2D(uField, uv).rgb;
  }
  // 1 where a line of a family of evenly spaced lines passes (anti-aliased, about px wide)
  float lineAt(float v, float spacing, float px) {
    float d = abs(fract(v / spacing + 0.5) - 0.5) * spacing;
    float w = fwidth(v) * px;
    return 1.0 - smoothstep(0.0, w, d);
  }
  vec3 pinLight(vec2 m) {
    vec3 c = vec3(0.0);
    for (int i = 0; i < ${le}; i++) {
      vec2 d = m - vec2(uPins[i].x, -uPins[i].z);
      float r2 = dot(d, d);
      c += uPinW[i] * (exp(-r2 / 0.03) * 0.36 + exp(-r2 / 0.6) * 0.08) * vec3(0.98, 0.52, 0.18);
    }
    return c;
  }
  vec3 applyFog(vec3 col) {
    float dist = length(vWorld - cameraPosition);
    return mix(col, uFog, smoothstep(uFogRange.x, uFogRange.y, dist));
  }
`,kn=`
  ${Yt}
  void main() {
    vec2 m = vec2(vWorld.x, -vWorld.z);
    vec3 f = fieldAt(m);
    float sd = (f.r * 255.0 - 128.0) / 127.0 * ${re.range.toFixed(1)};
    float qld = smoothstep(0.4, 0.6, f.g);
    float nsw = smoothstep(0.7, 0.9, f.b);
    float vic = smoothstep(0.32, 0.42, f.b) * (1.0 - smoothstep(0.58, 0.7, f.b));
    float focus = dot(vec3(qld, nsw, vic), uFocus);
    float lon = m.x / uCosLat + uLon0;
    float lat = m.y + uLat0;
    // the east lifted, the far west held back: a soft fall-off by longitude (no hard step at a state border)
    float east = smoothstep(133.0, 146.5, lon);

    // navy glass
    vec3 deep = vec3(0.066, 0.106, 0.215);
    vec3 glass = vec3(0.118, 0.19, 0.36);
    vec3 col = mix(deep, glass, 0.42 + east * 0.46 + focus * 0.12);
    // key light fall-off across the coast, and a cool sheen towards the coast (glass edge)
    float key = exp(-pow(length(m - vec2(uKey.x, -uKey.z)) / uKeyR, 2.0));
    col += vec3(0.05, 0.08, 0.14) * key;
    col += vec3(0.07, 0.10, 0.16) * (1.0 - smoothstep(0.0, 0.35, sd)) * east;

    // survey lines: a few fine coastal contours (fading inland) and a quiet 2-degree graticule
    float contour = lineAt(sd - 0.06, 0.16, 0.9) * smoothstep(0.03, 0.08, sd) * (1.0 - smoothstep(0.25, 0.9, sd));
    float grat = max(lineAt(lon, 2.0, 0.8), lineAt(lat, 2.0, 0.8));
    float lines = contour * (0.08 + 0.1 * east) + grat * (0.03 + 0.04 * east);
    col += vec3(0.62, 0.74, 0.98) * lines;

    col += pinLight(m);
    gl_FragColor = vec4(applyFog(col), 1.0);
  }
`,Hn=`
  ${Yt}
  void main() {
    vec2 m = vec2(vWorld.x, -vWorld.z);
    vec3 f = fieldAt(m);
    float sd = (f.r * 255.0 - 128.0) / 127.0 * ${re.range.toFixed(1)};
    vec3 col = vec3(0.058, 0.098, 0.2);
    float key = exp(-pow(length(m - vec2(uKey.x, -uKey.z)) / (uKeyR * 1.25), 2.0));
    col += vec3(0.03, 0.05, 0.09) * key;
    // a few soundings offshore, very faint, fading out to sea
    float off = -sd;
    float sound = lineAt(off, 0.35, 0.8) * smoothstep(0.1, 0.3, off) * (1.0 - smoothstep(0.5, 1.1, off));
    col += vec3(0.45, 0.58, 0.85) * sound * 0.05;
    col += pinLight(m) * 0.55;
    gl_FragColor = vec4(applyFog(col), 1.0);
  }
`,jn=`
  varying float vH;
  void main() {
    vH = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Gn=`
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vH;
  void main() {
    float a = pow(1.0 - vH, 1.15) * uAlpha;
    gl_FragColor = vec4(uColor * a, a);
  }
`;function Nn(){const d=document.createElement("canvas");d.width=d.height=128;const o=d.getContext("2d"),s=o.createRadialGradient(64,64,0,64,64,64);s.addColorStop(0,"rgba(255,255,255,1)"),s.addColorStop(.18,"rgba(255,255,255,0.55)"),s.addColorStop(.5,"rgba(255,255,255,0.12)"),s.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=s,o.fillRect(0,0,128,128);const f=new Wn(d);return f.colorSpace=Xt,f}function Vn(d,o){const s=(w,x)=>`${w[0].toFixed(3)},${w[1].toFixed(3)}|${x[0].toFixed(3)},${x[1].toFixed(3)}`,f=new Map,v=[];Object.entries(d).forEach(([w,x])=>{x.forEach(M=>{for(let A=0;A<M.length-1;A+=1){const D=M[A],k=M[A+1];v.push({a:D,b:k,state:w}),f.set(s(D,k),(f.get(s(D,k))??0)+1),f.set(s(k,D),(f.get(s(k,D))??0)+1)}})});const E=[],S=[],u=new Set;return v.forEach(({a:w,b:x,state:M})=>{if(!o.includes(M))return;const A=(f.get(s(w,x))??0)>1,D=Y(w[0],w[1],xe+.003),k=Y(x[0],x[1],xe+.003);if(A){if(u.has(s(x,w)))return;u.add(s(w,x)),S.push(...D,...k)}else E.push(...D,...k)}),{coast:E,border:S}}function qn(d){const{canvas:o,labels:s,outlines:f,pins:v,branches:E,reducedMotion:S}=d,u=new En({canvas:o,antialias:!0,alpha:!1,powerPreference:"high-performance"});u.setClearColor(ot,1),u.outputColorSpace=Xt;const w=new Pt,x=new Ut(30,1,.05,200),M=d.layer?.(u)??null,A=new Pt,D=new An(-1,1,1,-1,0,1),k=new se({color:ot,transparent:!0,opacity:0,depthTest:!1,depthWrite:!1});A.add(new N(new Wt(2,2),k));const He=Array.from({length:le},()=>new I(999,0,999)),ve=new Array(le).fill(0);v.slice(0,le).forEach((t,n)=>He[n].set(...Y(t.lon,t.lat)));const J={uField:{value:null},uBounds:{value:new we(re.x0,re.y0,re.x1,re.y1)},uPins:{value:He},uPinW:{value:ve},uFocus:{value:new I(0,0,0)},uFog:{value:ot.clone().convertLinearToSRGB()},uFogRange:{value:new Re(10,40)},uKey:{value:new I(...Y(151.5,-30.5))},uKeyR:{value:9},uCosLat:{value:ct},uLon0:{value:rt},uLat0:{value:lt}},je=new Oe({uniforms:J,vertexShader:$t,fragmentShader:kn}),Ge=new Oe({uniforms:J,vertexShader:$t,fragmentShader:Hn}),ee=new Ft({color:"#1c2f5c",roughness:.42,metalness:.25}),V=[];Object.values(f).forEach(t=>{t.forEach(n=>{if(n.length<4)return;const a=n.map(([y,c])=>new Re((y-rt)*ct,c-lt));V.push(new zn(a))})});const ut=new _n(V,{depth:xe,bevelEnabled:!1,curveSegments:1});ut.rotateX(-Math.PI/2);const Qt=new N(ut,[je,ee]);w.add(Qt);const Ne=new N(new Wt(160,160),Ge);Ne.rotation.x=-Math.PI/2,Ne.position.set(0,-.001,0),w.add(Ne),w.add(new Ln("#9fb6ea","#0b1430",1.4));const pt=new Cn("#ffffff",1.6);pt.position.set(6,10,8),w.add(pt);const{coast:Jt,border:Zt}=Vn(f,["QLD","NSW","VIC","ACT","SA","NT","TAS"]),en=new st().setPositions(Jt),ht=new at({color:14280191,linewidth:1.25,transparent:!0,opacity:.85,worldUnits:!1}),tn=new Nt(en,ht);w.add(tn);const nn=new st().setPositions(Zt),mt=new at({color:10466528,linewidth:1,transparent:!0,opacity:.4,dashed:!0,dashSize:.12,gapSize:.08,worldUnits:!1}),yt=new Nt(nn,mt);yt.computeLineDistances(),w.add(yt);const Ve=Nn(),xt=new Ye(.012,.012,1,8,1,!0);xt.translate(0,.5,0);const wt=new Ye(.036,.05,1,16,1,!0);wt.translate(0,.5,0);const on=new Bn(.026,16,10),sn=new se({color:Vt}),an=new se({color:"#ffc08a"}),$e=[],H=v.map((t,n)=>{const a=new Qe;a.position.set(...Y(t.lon,t.lat,xe));const y=t.kind==="state"||t.kind==="multi",c=Math.max(1,t.count),b=c===1?0:.045+.007*c,W=[];for(let U=0;U<c;U+=1){const G=U/c*Math.PI*2+.4,$=new Qe;$.position.set(Math.cos(G)*b,0,Math.sin(G)*b);const R=Fe*(1-.07*(U%3)),Z=new N(xt,sn);Z.scale.y=R;const Be=new Oe({uniforms:{uColor:{value:new ft("#ff9a4a").convertLinearToSRGB()},uAlpha:{value:.7}},vertexShader:jn,fragmentShader:Gn,transparent:!0,depthWrite:!1,blending:Je}),De=new N(wt,Be);De.scale.y=R;const e=new N(on,an);e.position.y=R;const i=new Tt(new Ot({map:Ve,color:"#ffb070",blending:Je,depthWrite:!1,transparent:!0,opacity:.9}));i.scale.setScalar(.24),i.position.y=R,$.add(Z,De,e,i),a.add($);const r={group:$,height:R,mat:Be,glowTop:i,marker:n,order:0};W.push(r),$e.push(r)}const C=b+.07,j=new N(new Ze(C,C+(y?.012:.018),y?40:64),new se({color:y?"#dfe6f5":Vt,transparent:!0,opacity:y?.75:.95}));if(j.rotation.x=-Math.PI/2,j.position.y=.004,a.add(j),y){const U=new N(new Ze(C+.05,C+.058,48,1,0,Math.PI*2),new se({color:"#dfe6f5",transparent:!0,opacity:.3}));U.rotation.x=-Math.PI/2,U.position.y=.004,a.add(U)}const g=new Tt(new Ot({map:Ve,color:"#ff9a4a",blending:Je,depthWrite:!1,transparent:!0,opacity:.6}));g.scale.setScalar(.36+b*2.4),g.position.y=.02,a.add(g);const P=new N(new Ye(Math.max(.2,b+.12),Math.max(.2,b+.12),Fe+.3,8),new se({visible:!1}));return P.position.y=(Fe+.3)/2,P.userData.pinId=t.id,a.add(P),w.add(a),{pin:t,group:a,beams:W,hit:P,glowBase:g,top:Fe,on:0,ringR:b}}),vt=t=>(t.pin.lon-153.03)**2+(t.pin.lat+27.47)**2;H.slice().sort((t,n)=>vt(t)-vt(n)).flatMap(t=>t.beams).forEach((t,n)=>t.order=n);const ge=E.map(t=>{const n=new Qe;n.position.set(...Y(t.lon,t.lat,xe));const a=new N(new Ze(.085,.099,4,1),new se({color:"#eef1f8"}));a.rotation.x=-Math.PI/2,a.rotation.z=Math.PI/4,a.position.y=.005;const y=new N(new Dn(.05),new Ft({color:"#ffffff",emissive:"#b9c6e6",emissiveIntensity:.7,roughness:.3}));return y.position.y=.17,n.add(a,y),w.add(n),{branch:t,group:n}});s.replaceChildren();const Se=document.createElementNS("http://www.w3.org/2000/svg","svg");Se.setAttribute("class","pm-leaders"),Se.setAttribute("aria-hidden","true"),s.appendChild(Se);const rn=(d.stateLabels??[]).map(t=>{const n=document.createElement("div");return n.className="pm-label pm-label--state",n.setAttribute("aria-hidden","true"),n.textContent=t.code,s.appendChild(n),{s:t,el:n,pos:new I(...Y(t.lon,t.lat,xe))}}),ln=H.map(t=>{const n=document.createElement("div");return n.className=`pm-label pm-label--pin${t.pin.kind&&t.pin.kind!=="place"?" pm-label--unnamed":""}`,n.setAttribute("aria-hidden","true"),n.innerHTML="<b></b><span></span>",n.querySelector("b").textContent=t.pin.name,n.querySelector("span").textContent=d.countLabel(t.pin.count),n.dataset.pin=t.pin.id,n.addEventListener("click",()=>d.onPick(t.pin.id)),s.appendChild(n),n}),cn=H.map(()=>{const t=document.createElementNS("http://www.w3.org/2000/svg","line");return Se.appendChild(t),t}),dn=ge.map(t=>{const n=document.createElement("div");return n.className="pm-label pm-label--branch",n.setAttribute("aria-hidden","true"),n.textContent=d.branchLabel(t.branch.name),n.dataset.branch=t.branch.id,s.appendChild(n),n}),fn=ge.map(()=>{const t=document.createElementNS("http://www.w3.org/2000/svg","line");return t.setAttribute("class","is-branch"),Se.appendChild(t),t}),_e=(t,n)=>{const a=Rn[t],y=n<.8&&a.tall,c=y?{...a,...a.tall}:a,[b,,W]=Y(c.lon,c.lat),C=x.fov*Math.PI/180,j=c.span/2/Math.tan(C/2),g=c.span/2/(Math.tan(C/2)*n),P=Math.max(j*.92,g*(y?.95:.82));return{tx:b,tz:W,dist:P,polar:c.polar,az:c.az}},un=t=>{const n=_e("all",t),a=t<.8,[y,,c]=a?Y(152.85,-27.6):Y(152.4,-27.8);return{tx:y,tz:c,dist:n.dist*(a?.34:.55),polar:.58,az:.12}},gt=(t,n,a)=>({tx:t.tx+(n.tx-t.tx)*a,tz:t.tz+(n.tz-t.tz)*a,dist:t.dist*Math.pow(n.dist/t.dist,a),polar:t.polar+(n.polar-t.polar)*a,az:t.az+(n.az-t.az)*a});let de=1,Me=S?1:0,be="all",ne=null,Ee=_e("all",1),Ae=null,qe=null,St=!1,oe=0,ie=0,ze=1,fe=0,Le=!1;const pn=performance.now(),Ke=()=>{const t=_e(be,de);if(be!=="all")return t;const n=de<.8?Te(ae((Me-.1)/.68)):Te(ae(Me/.78));return gt(un(de),t,n)},Mt=(t,n,a)=>{const y=n.az+a;t.position.set(n.tx+n.dist*Math.sin(n.polar)*Math.sin(y),n.dist*Math.cos(n.polar),n.tz+n.dist*Math.sin(n.polar)*Math.cos(y)),t.lookAt(n.tx,0,n.tz)},hn=(t,n)=>{Mt(x,ze===1?t:{...t,dist:t.dist/ze},n),J.uFogRange.value.set(t.dist*.9,t.dist*2.6)},mn=()=>{const t=o.clientWidth||1,n=o.clientHeight||1;Math.abs(oe)>.5||Math.abs(ie)>.5?x.setViewOffset(t,n,-ie,-oe,t,n):x.clearViewOffset(),x.updateProjectionMatrix(),te()};let bt=0;const Et=()=>{const t=o.clientWidth||1,n=o.clientHeight||1,a=Math.min(window.devicePixelRatio||1,2);u.setPixelRatio(a),u.setSize(t,n,!1),de=t/n,x.aspect=de,oe||ie?x.setViewOffset(t,n,-ie,-oe,t,n):x.clearViewOffset(),x.updateProjectionMatrix(),ht.resolution.set(t,n),mt.resolution.set(t,n),M?.resize(t,n,a),ne||(Ee=Ke()),te()},Ce=new I,ue=(t,n,a)=>(Ce.copy(t).project(x),{x:(Ce.x*.5+.5)*n,y:(-Ce.y*.5+.5)*a,front:Ce.z<1}),Xe=10,yn=t=>{const n=o.clientWidth,a=o.clientHeight,y=[],c=new I,b=(e,i,r,h)=>{const z=(e.y+i.y)/2;return[{x0:e.x-r/2,y0:e.y-h-9,side:"top"},{x0:e.x+12,y0:e.y-h/2,side:"right"},{x0:e.x-r-12,y0:e.y-h/2,side:"left"},{x0:i.x+14,y0:z-h/2,side:"right"},{x0:i.x-r-14,y0:z-h/2,side:"left"},{x0:i.x-r/2,y0:i.y+12,side:"below"},{x0:e.x+10,y0:e.y-h-4,side:"right"},{x0:e.x-r-10,y0:e.y-h-4,side:"left"},{x0:i.x+14,y0:i.y+4,side:"right"},{x0:i.x-r-14,y0:i.y+4,side:"left"}]},W=H.map((e,i)=>{c.set(0,e.top*Math.max(.001,e.on)+.05,0),e.group.localToWorld(c);const r=ue(c,n,a);c.set(0,0,0),e.group.localToWorld(c);const h=ue(c,n,a),z=h.x>4&&h.x<n-4&&h.y>4&&h.y<a-4;return{i,o:e,t:r,f:h,shown:r.front&&z&&e.on>.5&&t>0,rank:(e.pin.id===Ae?100:0)+10+e.pin.count}}),C=o.getBoundingClientRect(),j=(d.avoid?.()??[]).filter(e=>e.width>0&&e.height>0).map(e=>({l:e.left-C.left,r:e.right-C.left,t:e.top-C.top,b:e.bottom-C.top})),g=e=>j.some(i=>e.x>i.l&&e.x<i.r&&e.y>i.t&&e.y<i.b);W.forEach(e=>{(g(e.t)||g(e.f))&&(e.shown=!1)});const P=n<600?42:30,U=W.map((e,i)=>i),G=e=>U[e]===e?e:U[e]=G(U[e]);W.forEach(e=>W.forEach(i=>{e.i<i.i&&e.shown&&i.shown&&Math.hypot(e.t.x-i.t.x,e.t.y-i.t.y)<P&&(U[G(e.i)]=G(i.i))}));const $=new Map;W.forEach(e=>{const i=G(e.i);$.set(i,[...$.get(i)??[],e])}),$.forEach(e=>{e.sort((m,B)=>B.o.pin.lat-m.o.pin.lat);const i=e.map(m=>ln[m.i]),r=i.map(m=>m.offsetWidth),h=i.map(m=>m.offsetHeight),z=Math.max(...r),l=h.reduce((m,B)=>m+B,0)+Xe*(e.length-1),_={x:e.reduce((m,B)=>m+B.t.x,0)/e.length,y:Math.min(...e.map(m=>m.t.y))},p={x:e.reduce((m,B)=>m+B.f.x,0)/e.length,y:Math.max(...e.map(m=>m.f.y))};y.push({els:i,ws:r,hs:h,w:z,h:l,kind:"pin",ax:_.x,ay:_.y,rank:Math.max(...e.map(m=>m.rank))+e.length,show:e.every(m=>m.shown),anchors:e.map(m=>({x:m.t.x,y:m.t.y})),lines:e.map(m=>cn[m.i]),spots:b(_,p,z,l)})}),ge.forEach((e,i)=>{const r=dn[i],h=r.offsetWidth,z=r.offsetHeight;c.set(0,0,0),e.group.localToWorld(c);const l=ue(c,n,a),_=l.x>4&&l.x<n-4&&l.y>4&&l.y<a-4,p=n<600;y.push({els:[r],ws:[h],hs:[z],w:h,h:z,rank:p?300:6,show:l.front&&_&&t>0&&!g(l),kind:"branch",ax:l.x,ay:l.y-8,anchors:[{x:l.x,y:l.y-8}],lines:[fn[i]],near:p,spots:[{x0:l.x+12,y0:l.y-z/2,side:"right"},{x0:l.x-h-12,y0:l.y-z/2,side:"left"},{x0:l.x-h/2,y0:l.y+10,side:"below"},{x0:l.x-h/2,y0:l.y-z-12,side:"top"},{x0:l.x+10,y0:l.y+4,side:"right"},{x0:l.x-h-10,y0:l.y+4,side:"left"},{x0:l.x+10,y0:l.y-z-4,side:"right"},{x0:l.x-h-10,y0:l.y-z-4,side:"left"}]})}),rn.forEach(e=>{const i=ue(e.pos,n,a),r=e.el.offsetWidth,h=e.el.offsetHeight;y.push({els:[e.el],ws:[r],hs:[h],w:r,h,rank:5,show:i.front&&t>0,kind:"state",spots:[{x0:i.x-r/2,y0:i.y-h/2,side:"centre"},{x0:i.x-r/2,y0:i.y-h/2-h-6,side:"centre"},{x0:i.x-r/2,y0:i.y+h/2+6,side:"centre"},{x0:i.x-r-10,y0:i.y-h/2,side:"centre"}]})});const R=[],Z=o.getBoundingClientRect();(d.avoid?.()??[]).forEach(e=>{e.width>0&&e.height>0&&R.push({x0:e.left-Z.left-4,y0:e.top-Z.top-4,w:e.width+8,h:e.height+8})});const Be=(e,i)=>{c.set(0,0,0),e.localToWorld(c);const r=ue(c,n,a);r.front&&R.push({x0:r.x-i,y0:r.y-i,w:i*2,h:i*2})};t>0&&(H.forEach(e=>{if(e.on<=.5)return;const i=e.ringR+.03,r=[[-i,0,0],[i,0,0],[0,0,-i],[0,0,i],[-i,e.top*e.on,0],[i,e.top*e.on,0]].map(([p,m,B])=>(c.set(p,m,B),e.group.localToWorld(c),ue(c,n,a)));if(!r.every(p=>p.front))return;const h=r.map(p=>p.x),z=r.map(p=>p.y),l=Math.min(...h)-5,_=Math.min(...z)-1;R.push({x0:l,y0:_,w:Math.max(...h)+5-l,h:Math.max(...z)+6-_})}),ge.forEach(e=>Be(e.group,9)));const De=Math.min(80,a*.1);y.slice().sort((e,i)=>i.rank-e.rank).forEach(e=>{let i=null;if(e.show){const l=[];if(e.kind!=="state")for(const p of e.near?[26,44,62]:[34,56,84,118,150])for(let m=0;m<12;m+=1){const B=m/12*Math.PI*2-Math.PI/2,L=Math.cos(B),he=Math.sin(B),me=e.ax+L*p,q=e.ay+he*p;l.push({x0:L>=.2?me:L<=-.2?me-e.w:me-e.w/2,y0:he>=.2?q:he<=-.2?q-e.h:q-e.h/2,side:L>.2?"right":L<-.2?"left":"top",lead:!0})}const _=p=>{const m=Math.min(Math.max(e.ax,p.x0),p.x0+e.w),B=Math.min(Math.max(e.ay,p.y0),p.y0+e.h);for(let L=.3;L<1;L+=.1){const he=e.ax+(m-e.ax)*L,me=e.ay+(B-e.ay)*L;if(R.some(q=>he>q.x0&&he<q.x0+q.w&&me>q.y0&&me<q.y0+q.h))return!0}return!1};for(const p of[...e.spots,...l]){const m=p.x0>6&&p.x0+e.w<n-6&&p.y0>De&&p.y0+e.h<a-8,B=R.some(L=>p.x0<L.x0+L.w+5&&p.x0+e.w+5>L.x0&&p.y0<L.y0+L.h+3&&p.y0+e.h+3>L.y0);if(m&&!B&&!(p.lead&&_(p))){i=p;break}}}const r=i??e.spots[0];i&&R.push({x0:r.x0,y0:r.y0,w:e.w,h:e.h});let h=r.y0;e.lines?.forEach((l,_)=>{const p=e.anchors[_],m=r.side==="left"?r.x0+e.w-e.ws[_]:r.side==="top"||r.side==="below"||r.side==="centre"?r.x0+(e.w-e.ws[_])/2:r.x0,B=Math.min(Math.max(p.x,m),m+e.ws[_]),L=Math.min(Math.max(p.y,h),h+e.hs[_]);h+=e.hs[_]+Xe,i&&Math.hypot(B-p.x,L-p.y)>9?(l.setAttribute("x1",p.x.toFixed(1)),l.setAttribute("y1",p.y.toFixed(1)),l.setAttribute("x2",B.toFixed(1)),l.setAttribute("y2",L.toFixed(1)),l.style.opacity=String(Math.min(1,t))):l.style.opacity="0"});let z=r.y0;e.els.forEach((l,_)=>{const p0=r.side==="left"?r.x0+e.w-e.ws[_]:r.side==="top"||r.side==="below"||r.side==="centre"?r.x0+(e.w-e.ws[_])/2:r.x0,p=Math.min(Math.max(6,p0),Math.max(6,n-e.ws[_]-6));l.dataset.side=r.side,l.dataset.shown=i?"1":"0",l.style.transform=`translate3d(${p.toFixed(1)}px, ${z.toFixed(1)}px, 0)`,l.style.opacity=i?String(Math.min(1,t)):"0",l.style.pointerEvents=i&&e.kind==="pin"?"auto":"none",l.classList.toggle("is-focus",l.dataset.pin===Ae&&!!Ae),z+=e.hs[_]+Xe})})},At=t=>{if(fe=0,Le)return;let n=!1;if(ne){const g=ae((t-ne.start)/ne.dur);Ee=gt(ne.from,Ke(),Te(g)),g>=1?ne=null:n=!0}else Ee=Ke();const a=(t-pn)/1e3,y=S?0:Math.sin(a*.12)*.03;hn(Ee,y);const c=!S;H.forEach(g=>g.on=0),$e.forEach((g,P)=>{const U=S?1:ae((Me-.03-g.order*.008)/.07),G=H[g.marker];G.on=Math.max(G.on,U);const $=Math.max(.001,U);g.group.scale.set(1,$,1);const R=c?.88+.12*Math.sin(a*2+P*.7):1,Z=G.pin.id===qe||G.pin.id===Ae;g.mat.uniforms.uAlpha.value=(Z?1:.72)*U*R,g.glowTop.material.opacity=(Z?1:.85)*U,g.glowTop.scale.setScalar(Z?.32:.24)}),H.forEach((g,P)=>{P<le&&(ve[P]=g.on),g.glowBase.material.opacity=.6*g.on});const b=M?M.mapMix():1,W=(S?1:ae((Me-.56)/.1))*(b>.98?1:0);yn(W);const C=o.clientWidth||1,j=o.clientHeight||1;u.autoClear=!0,b>.001?(u.render(w,x),b<.999&&(k.opacity=1-b,u.autoClear=!1,u.render(A,D))):u.clear(),M&&(u.autoClear=!1,u.clearDepth(),M.draw(u,a,C,j),u.autoClear=!0),St&&(n||!S)&&(fe=requestAnimationFrame(At))};function te(){!fe&&!Le&&(fe=requestAnimationFrame(At))}const zt=new Fn,_t=new Re,xn=H.map(t=>t.hit),Lt=t=>{if(M&&(M.mapMix()<.98||M.blocksInput?.()))return null;const n=o.getBoundingClientRect();return _t.set((t.clientX-n.left)/n.width*2-1,-((t.clientY-n.top)/n.height)*2+1),zt.setFromCamera(_t,x),zt.intersectObjects(xn,!1)[0]?.object.userData.pinId??null},Ct=t=>{const n=Lt(t);n!==qe&&(qe=n,o.style.cursor=n?"pointer":"",te())},Bt=t=>{const n=Lt(t);n&&d.onPick(n)};o.addEventListener("pointermove",Ct),o.addEventListener("click",Bt);const wn=new Promise(t=>{new Pn().load(re.url,n=>{n.colorSpace=Un,n.generateMipmaps=!1,n.minFilter=It,n.magFilter=It,J.uField.value=n,te(),t()},void 0,()=>t())});Et();const pe=new Ut(30,1,.05,200);return{ready:wn,setScroll:t=>{Me=S?1:ae(t),te()},flyTo:t=>{t!==be&&(ne=S?null:{from:{...Ee},to:t,start:performance.now(),dur:1400},be=t,J.uFocus.value.set(t==="QLD"?1:0,t==="NSW"?1:0,t==="VIC"?1:0),te())},focusPin:t=>{Ae=t,te()},setRunning:t=>{St=t,t&&te()},setShift:(t,n=0,a=1)=>{if(Math.abs(t-oe)<1&&Math.abs(n-ie)<1&&Math.abs(a-ze)<.005)return;cancelAnimationFrame(bt);const y=oe,c=ie,b=ze,W=performance.now(),C=d.reducedMotion?0:700,j=g=>{const P=C?Te(ae((g-W)/C)):1;oe=y+(t-y)*P,ie=c+(n-c)*P,ze=b+(a-b)*P,mn(),P<1&&!Le&&(bt=requestAnimationFrame(j))};j(W)},markersAtRest:(t=1)=>{const n=o.clientWidth||1,a=o.clientHeight||1;pe.aspect=n/a,pe.updateProjectionMatrix();const y=_e(be,de);Mt(pe,t===1?y:{...y,dist:y.dist/t},0),pe.updateMatrixWorld();const c=new I;return H.map(b=>{c.set(0,0,0),b.group.localToWorld(c),c.project(pe);const W=(c.x*.5+.5)*n,C=(-c.y*.5+.5)*a;return c.set(0,b.top,0),b.group.localToWorld(c),c.project(pe),{id:b.pin.id,x:W,y:C,top:(-c.y*.5+.5)*a,tx:(c.x*.5+.5)*n}})},counts:()=>({beams:$e.length,markers:H.length,branches:ge.length,beamsByMarker:Object.fromEntries(H.map(t=>[t.pin.id,t.beams.length]))}),resize:Et,dispose:()=>{Le=!0,fe&&cancelAnimationFrame(fe),o.removeEventListener("pointermove",Ct),o.removeEventListener("click",Bt),M?.dispose(),[w,A].forEach(t=>t.traverse(n=>{const a=n;a.geometry?.dispose?.();const y=a.material;(Array.isArray(y)?y:y?[y]:[]).forEach(c=>c.dispose())})),Ve.dispose(),J.uField.value?.dispose(),u.dispose(),s.replaceChildren()}}}export{qn as createProjectsMap};
