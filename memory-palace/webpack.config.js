const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    mode: 'production',
    target: 'node',
    entry: './src/index.ts',
    output: {
        filename: 'index.js',
        path: path.resolve(__dirname, 'dist'),
        library: {
            type: 'commonjs'
        }
    },
    resolve: {
        extensions: ['.ts', '.tsx', '.js'],
        alias: {
            api: path.resolve(__dirname, 'api')
        }
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/
            }
        ]
    },
    plugins: [
        new CopyPlugin({
            patterns: [
                { from: 'src/manifest.json', to: 'manifest.json' },
                { from: 'node_modules/three/build/three.min.js', to: 'three.min.js' },
                { from: 'src/palace.js', to: 'palace.js', noErrorOnMissing: true }
            ]
        })
    ],
    externals: {
        'api': 'commonjs api'
    }
};