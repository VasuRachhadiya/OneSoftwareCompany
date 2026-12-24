/**
 * Open-source license attributions matching the real dependencies installed in package.json.
 */

export interface LicenseAttribution {
  name: string;
  version: string;
  license: string;
  repository: string;
  purpose: string;
}

export const OPEN_SOURCE_LICENSES: LicenseAttribution[] = [
  { name: 'next', version: '^15.3.0', license: 'MIT', repository: 'https://github.com/vercel/next.js', purpose: 'Full-stack React framework & API routes' },
  { name: 'react / react-dom', version: '^19.1.0', license: 'MIT', repository: 'https://github.com/facebook/react', purpose: 'UI component runtime' },
  { name: 'three', version: '^0.175.0', license: 'MIT', repository: 'https://github.com/mrdoob/three.js', purpose: 'WebGL 3D rendering engine' },
  { name: '@react-three/fiber', version: '^9.1.0', license: 'MIT', repository: 'https://github.com/pmndrs/react-three-fiber', purpose: 'React reconciler for Three.js' },
  { name: '@react-three/drei', version: '^10.0.0', license: 'MIT', repository: 'https://github.com/pmndrs/drei', purpose: 'Three.js lighting & environment helpers' },
  { name: '@google/genai', version: '^1.0.0', license: 'Apache-2.0', repository: 'https://github.com/googleapis/js-genai', purpose: 'Google Gemini API SDK' },
  { name: '@monaco-editor/react', version: '^4.7.0', license: 'MIT', repository: 'https://github.com/suren-atoyan/monaco-react', purpose: 'Optional rich code editor wrapper (MIT; Monaco Editor is MIT)' },
  { name: 'framer-motion', version: '^12.6.0', license: 'MIT', repository: 'https://github.com/framer/motion', purpose: 'UI transition animations' },
  { name: 'jszip', version: '^3.10.1', license: 'MIT / GPLv3 dual', repository: 'https://github.com/Stuk/jszip', purpose: 'Client-side ZIP archive export' },
  { name: 'lucide-react', version: '^0.487.0', license: 'ISC', repository: 'https://github.com/lucide-icons/lucide', purpose: 'UI icons' },
  { name: 'zustand', version: '^5.0.3', license: 'MIT', repository: 'https://github.com/pmndrs/zustand', purpose: 'State management store' },
  { name: 'tailwindcss', version: '^4.1.0', license: 'MIT', repository: 'https://github.com/tailwindlabs/tailwindcss', purpose: 'Utility CSS styling framework' },
  { name: 'typescript', version: '^5.8.0', license: 'Apache-2.0', repository: 'https://github.com/microsoft/TypeScript', purpose: 'Static type checking' },
];
