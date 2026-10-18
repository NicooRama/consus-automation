import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const basename = '/consus-automation';

// @consus/react-forms 5.0.0 importa de @consus/react-ui componentes que la 5.0.8
// borró. Solo para los imports que salen de react-forms, `@consus/react-ui`
// resuelve a un shim que reexporta la librería y agrega esos componentes. Un
// alias no alcanza porque aplicaría a todo el proyecto (y al propio shim).
// Copiado de stockear/kaizen; se borra cuando se publique un react-forms que no los use.
const reactFormsShim = fileURLToPath(new URL('./src/lib/@consus/react-ui/legacy/react-forms.shim.ts', import.meta.url));
const consusReactFormsShim = (): Plugin => ({
    name: 'consus-react-forms-shim',
    enforce: 'pre',
    resolveId(source, importer) {
        if (source === '@consus/react-ui' && importer && /[\\/]node_modules[\\/]@consus[\\/]react-forms[\\/]/.test(importer)) {
            return reactFormsShim;
        }
        return null;
    },
});

export default defineConfig({
    base: `${basename}/`,
    plugins: [consusReactFormsShim(), react(), tailwindcss()],
    optimizeDeps: {
        // Si se pre-bundlea react-forms, su import de `@consus/react-ui` no pasa por
        // el shim. Sus dependencias CJS se piden a mano.
        exclude: ['@consus/react-forms'],
        include: ['validator', 'yup', 'formik', 'react-hook-form', 'date-fns'],
    },
    resolve: {
        // Anclados: un alias de string matchea por prefijo y reescribiría también los
        // imports internos de los shims.
        alias: [{
            find: /^react-paginate$/,
            replacement: fileURLToPath(new URL('./src/lib/react-paginate/react-paginate.shim.js', import.meta.url)),
        }, {
            find: /^prismjs$/,
            replacement: fileURLToPath(new URL('./src/lib/prismjs/prismjs.shim.js', import.meta.url)),
        }],
    },
    build: {
        outDir: './build'
    },
    server: {
        proxy: {
            [`${basename}/api`]: {
                target: 'http://localhost:4000',
                changeOrigin: true,
                secure: false,
            }
        }
    },
});
