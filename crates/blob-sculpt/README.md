# blob-sculpt

Placeholder for the Rust WASM sculpting kernel.

When ready, initialize with:

```bash
cargo init --lib
```

Add to `Cargo.toml`:

```toml
[lib]
crate-type = ["cdylib"]

[dependencies]
wasm-bindgen = "0.2"
```

Build with:

```bash
wasm-pack build --target web
```
