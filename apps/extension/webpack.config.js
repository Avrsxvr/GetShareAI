const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = [
    // Background Service Worker Config
    {
        mode: 'development',
        devtool: 'inline-source-map',
        entry: {
            background: './src/background/index.ts',
        },
        module: {
            rules: [
                { test: /\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },
            ],
        },
        resolve: { extensions: ['.tsx', '.ts', '.js'] },
        output: { filename: '[name].js', path: path.resolve(__dirname, 'dist') },
        target: 'webworker',
        plugins: [
            new CopyPlugin({ patterns: [{ from: "manifest.json", to: "manifest.json" }] }),
        ],
    },
    // Content Script Config
    {
        mode: 'development',
        devtool: 'inline-source-map',
        entry: {
            content: './src/content/index.tsx'
        },
        module: {
            rules: [
                { test: /\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },
                {
                    test: /\.css$/,
                    use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader']
                }
            ],
        },
        resolve: { extensions: ['.tsx', '.ts', '.js'] },
        output: { filename: '[name].js', path: path.resolve(__dirname, 'dist') },
        target: 'web',
        plugins: [
            new MiniCssExtractPlugin({
                filename: "[name].css",
            }),
        ]
    }
];
