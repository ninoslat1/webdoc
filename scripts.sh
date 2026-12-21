cd extension || exit 1
bun run compile || exit 1

cd ../web || exit 1
bun dev