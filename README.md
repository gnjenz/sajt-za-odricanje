# AngularPrviProjekat

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.7.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Shared data and deployment

The app now stores posts through the server, so all users see the same list as long as they use the same deployed app.

For deployment, the project is prepared for Render:

1. Push the repository to GitHub.
2. Create a new Blueprint service on Render and select the repository.
3. Render will read `render.yaml`, build the Angular SSR app, and run the Express server.
4. Posts are stored in `renunciations.json` inside the mounted disk path from the `DATA_DIR` environment variable.

Important:

- shared posts require one deployed server that everyone opens
- the mounted disk keeps data across restarts and redeploys
- local `data/renunciations.json` is still used when you run the app on your own machine

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
