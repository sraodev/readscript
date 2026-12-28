# Contributing

Small, tested changes are welcome. You can work on the web app on any computer. The Mac app needs an Apple silicon Mac.

## Make a change

1. For anything larger than a small fix, open an issue first and say how you would do it.
2. Fork the repository and create a branch.
3. Keep the change to one thing, and run the checks in the [development guide](./docs/operations/development.md). GitHub runs the same ones on every pull request.
4. Open a pull request that says what was wrong, what you changed and how you checked it.

## What we look for

- Add a test for a bug you fix. Tests sit next to the code and run on Node's own test runner.
- Use what is already there before adding a package. If you need one, say why.
- Keep screens simple. Every label and button has to earn its place.
- Respect reduced motion. A page must be complete without any animation.
- Say what you could not check, such as Safari or a Mac without a notch.
- Never commit keys, or scripts that belong to someone else.

By contributing you agree that your work is released under the [MIT license](./LICENSE). Please follow the [code of conduct](./CODE_OF_CONDUCT.md).
