import {
  ExtrudeGeometry, Group, Mesh, PerspectiveCamera, Scene, ShaderMaterial,
  Vector2, Vector3, WebGLRenderer,
} from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import svg from '../../public/brand/lp.svg?raw'

// Directional studio strips evaluated in reflection space. The finish and
// lettering stay attached to the mesh, the wet reveal lives in screen space.
const vertexShader = /* glsl */ `
  varying vec3 vLocal, vNormal, vView;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    vView = -p.xyz;
    vLocal = position;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * p;
  }
`
const fragmentShader = /* glsl */ `
  varying vec3 vLocal, vNormal, vView;
  uniform vec2 lightPos, resolution;
  uniform vec3 history[STEPS];
  uniform float letter;
  float grain(vec2 p) {
    vec3 a = fract(vec3(p.xyx) * .1031);
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  float strip(float x, float halfWidth, float blur) {
    return 1. - smoothstep(halfWidth, halfWidth + blur, abs(x));
  }
  float reveal(vec2 p) {
    float wet = 0.;
    for (int i = 1; i < STEPS; i++) {
      vec3 a = history[i-1], b = history[i];
      if (min(a.z, b.z) < .001) continue;
      vec2 d = b.xy - a.xy;
      float t = clamp(dot(p - a.xy,d) / max(dot(d,d), .00001), 0., 1.);
      float weight = mix(a.z, b.z, t);
      float dist = length(p - a.xy - d * t);
      wet = max(wet, weight - dist * 4.7);
    }
    float ripple = sin(43.*p.y + sin(19.*p.x)) * sin(33.*p.x + 12.*p.y);
    ripple += .22 * sin(154.*p.y + 48.*p.x) * sin(125.*p.x);
    return smoothstep(.105, .165, wet + ripple * .079);
  }
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    vec3 r = reflect(-v,n);
    vec2 uv = gl_FragCoord.xy / resolution;
    float wet = reveal(vec2(uv.x * .85, uv.y));
    float satin = grain(floor(vLocal.xy * vec2(.08, 2.4))) - .5;
    float fresnel = pow(1. - clamp(dot(n,v),0.,1.), 4.);
    float band = r.y - r.x * .48 - lightPos.y * .14 - lightPos.x * .065;
    float broad = strip(band - .037, .002, .115);
    float narrow = strip(band - .328, .004, .061);
    float edge = strip(r.x + .68, .06, .16) + strip(r.y + .72, .08, .18);
    vec3 lamp = normalize(vec3(lightPos * .68 + vec2(.1,.2), 1.));
    float spot = pow(max(0., dot(lamp,r)), 22.);
    vec3 steel = vec3(.006, .008, .009) + vec3(.91,.95,1.) *
      (.093*broad + .042*narrow + .39*edge + .095*fresnel + .051*spot);
    steel *= 1. + .12*satin;
    float top = smoothstep(-.6,.6, 48. - vLocal.y + .29 * vLocal.x);
    float paint = letter * top;
    paint = mix(paint, 1. - paint, wet);
    vec3 volt = vec3(.658,1.,.001) * (.72 + .22*max(n.z,0.) + .06*broad + satin*.025);
    volt += vec3(.021*broad + .042*spot);
    float face = smoothstep(.69,.96,n.z);
    vec3 color = mix(steel, volt, paint * face);
    float inlay = strip(vLocal.z + 31., 5., .6);
    color = mix(color, vec3(.66,1.,.001), inlay);
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }
`

export function createMonogram(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, mobile: boolean) {
  const paths = new SVGLoader().parse(svg.replaceAll('currentColor', '#d4ff00')).paths
  if (paths.length !== 2) throw Error('LP paths unavailable')
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 595 / 700, 900, 1650)
  camera.position.z = 350 / Math.tan(Math.PI / 12)
  const group = new Group()
  scene.add(group)
  const resolution = new Vector2()
  const light = new Vector2()
  const trail = Array.from({length: mobile ? 5 : 12}, () => new Vector3())
  const meshes = paths.map((path, index) => {
    const geometry = new ExtrudeGeometry(path.toShapes(), {
      depth: 84, bevelEnabled: true, bevelSize: 3.2, bevelThickness: 4,
      bevelSegments: mobile ? 3 : 5, curveSegments: mobile ? 6 : 12,
    })
    geometry.translate(-840, -482, -42)
    const material = new ShaderMaterial({
      vertexShader, fragmentShader, defines: { STEPS: trail.length },
      uniforms: {
        lightPos: {value: light}, resolution: {value: resolution},
        history: {value: trail}, letter: {value: index},
      },
    })
    const mesh = new Mesh(geometry, material)
    mesh.scale.y = -1
    group.add(mesh)
    return mesh
  })
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  let failed = false
  renderer.debug.onShaderError = () => { failed = true }
  return {
    resize() {
      const w = canvas.clientWidth || 1
      const h = canvas.clientHeight || 1
      const ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.65,
        Math.sqrt((mobile ? 210000 : 850000) / (w * h)))
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
      renderer.getDrawingBufferSize(resolution)
    },
    draw(x: number, y: number, travel: number, samples: readonly number[][]) {
      group.rotation.set(-.18 - y * .05 + travel * .06, .24 + x * .055, 0)
      group.position.set(3 + x * 9, 5 + y * 7 - travel * 32, 0)
      light.set(x, y)
      trail.forEach((point, i) => point.fromArray(samples[i]))
      renderer.render(scene, camera)
      return !failed && !context.isContextLost()
    },
    dispose() {
      meshes.forEach(({material, geometry}) => { geometry.dispose(); material.dispose() })
      renderer.dispose()
    },
  }
}
