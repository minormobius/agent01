#!/bin/sh
set -eu
rustc --edition=2024 --target=wasm32-unknown-unknown --crate-type cdylib -O -C panic=abort -C strip=symbols abi.rs -o web/tide.wasm
