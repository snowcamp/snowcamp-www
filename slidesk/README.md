# SliDesk theme

[SliDesk](https://github.com/slidesk/slidesk) theme for talks at [SnowCamp](https://snowcamp.io/),
published on [slidesk.link](https://slidesk.link) as `@lgatellier/snowcamp`.
Imported from [lgatellier/slidesk-snowcamp-theme](https://github.com/lgatellier/slidesk-snowcamp-theme)
by Léo Gatellier (MIT, see [`LICENSE`](LICENSE)).

The theme lives in [`snowcamp/`](snowcamp/); see [`snowcamp/README.md`](snowcamp/README.md) for usage.

## Sponsors slide

`snowcamp/sponsors.sdf` and the logos in `snowcamp/sponsors/` are generated from the
site data (`src/data/current-sponsors.yml`, `src/data/sponsors.yaml` and the partners
of `src/data/current.yaml`). They are not committed:

```sh
npm run slidesk
```

The slide references the logos from `themes/@lgatellier__snowcamp/`, where the hub
installs the theme.

## Publish a new version to slidesk.link

```sh
npm run slidesk
cd slidesk
bunx slidesk link login
bunx slidesk theme push snowcamp
```

The folder name sets the hub name: keep it `snowcamp`.

The logos and SnowCamp images belong to their respective owners.
