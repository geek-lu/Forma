# @forma-mf/react

React rendering adapter for Forma: `FormaProvider`, `Manifest`, and `Slot`.

## Install

```sh
npm install @forma-mf/react @forma-mf/runtime cordis react react-dom
```

## Usage

```tsx
import {FormaProvider, Manifest, Slot} from '@forma-mf/react';

<FormaProvider forma={forma}>
    <Manifest value={manifest}>
        <Slot name="page" />
    </Manifest>
</FormaProvider>
```

Read the [Forma guide](https://github.com/geek-lu/Forma#readme) for the complete host wiring.
