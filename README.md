# NativeScript React

React for [NativeScript](https://nativescript.org).

| Package                                                     | Description                                |
| ----------------------------------------------------------- | ------------------------------------------ |
| [`@nativescript-community/react`](packages/react)           | The React renderer.                        |
| [`@nativescript-community/vite-react`](packages/vite-react) | The React flavor for `@nativescript/vite`. |

## Development

```bash
npm install
npx nx run-many -t build typecheck test
```

`npm-publish.yml` releases both packages, each with its own version, tag (`{version}-{project}`) and changelog: run it from the Actions tab with the project to release.

## License

MIT
