# CLAUDE.md

## Project conventions

Follow the project conventions in [`docs/`](docs/README.md).
They specify project structure, code style, components, styling, 
schemas, data and state handling, forms, and testing, etc.

## Writing

Never use em dashes or join sentences with a semicolon anywhere in the project:
code comments, docs, README, commit messages and UI text. Write separate short sentences instead.

## Dependencies

Never run npm package install, uninstall or update commands that downloads a package, etc. 
without asking first. Either ask for permission, or tell the user which packages to install 
and let them do it manually.
