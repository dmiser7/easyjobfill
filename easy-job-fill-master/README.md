# EasyJOBFILL Website README

## Tech Stack

### [Bun](https://bun.com/)

[Bun](https://bun.com/) is an all-in-one JavaScript runtime & toolkit designed for speed, complete with a bundler, test runner, and Node.js-compatible package manager.

[Bun](https://bun.com/) is being used as a JavaScript runtime and package manager leading to faster build and quicker installation.

### [AstroJS](https://astro.build/)

[Astro](https://astro.build/) is a JavaScript web framework optimised for building fast, content-driven websites. The main focus of [Astro](https://astro.build/) is to build static websites wwith minimal JavaScript.

Considering this website is static and has no business logic and no state (barring the mobile menu being toggled) [Astro](https://astro.build/) made sense as a Framework.

[Astro](https://astro.build/) has syntax which has similarities to Svelte (in terms of looking like mini HTML files) and React (JSX-like templates vs directives).

[Astro](https://astro.build/) can also use any front end UI framework, so as and if the need arises a frame work such as [React](https://react.dev/) can be used.

### [Tailwind CSS](https://tailwindcss.com/)

To make responsive styling easier, and CSS less verbose, [Tailwind CSS](https://tailwindcss.com/) has been used to generate the styles applied to classes.

REMs have been used to implement spacing and font sizing. 1 REM is the base font size applied to the body. So, barring special cases, the base font size is changed according to screen size and the site scales appropriately.

### [BiomeJS](http://biomejs.dev/) & [Prettier](https://prettier.io/)

[BiomeJS](http://biomejs.dev/); an extremely simple and fast tool which handles code formatting and linting, has been used. Besides being quicker to run, it is also significantly quicker and simpler to imlpement than the ESLint, Stylelint and [Prettier](https://prettier.io/ combination.

[BiomeJS](http://biomejs.dev/) does not support Astro code formatting so instead Astro files are formatted using [Prettier](https://prettier.io/, the [Prettier Astro plugin](https://www.npmjs.com/package/prettier-plugin-astro) and the [Astro language server](https://www.npmjs.com/package/@astrojs/language-server); while being linted by [BiomeJS](http://biomejs.dev/).

### [Nanostores](https://www.npmjs.com/package/nanostores)

Astro does is not reactive nor does it have state. Nanostores has been used to add state with minimal code bloat so that we can elegantly handle the opening and closing of the mobile menu.

In the future if there is a need for persistant state, or state that is shared between tabs, (that saves to, and loads from local browser storage) you can use [Persistent Nano Stores](https://www.npmjs.com/package/@nanostores/persistent)

### [Husky](https://typicode.github.io/husky/) & [Lint Staged](https://www.npmjs.com/package/lint-staged)

[Husky](https://typicode.github.io/husky/) is used to run a task pre-commit. The task being run is [Lint Staged](https://www.npmjs.com/package/lint-staged).

[Lint Staged](https://www.npmjs.com/package/lint-staged) is a command which is configured to run a lint fix and format on all files staged for commit. If it is successful the fixed files are committed, if it is not successful the commit is blocked.

### [Netlify](https://app.netlify.com/)

## Setting Up Your Dev Environment

### 1. Install [Bun](https://bun.com/)

Follow the [installation instructions](https://bun.com/get) to install [Bun](https://bun.com/).

### 2. Clone Repo

Clone the EasyJOBFILL website [GitHub repo](https://github.com/larioborges/easy-job-fill) using:

- **https:** `git clone https://github.com/larioborges/easy-job-fill.git`
- **ssh:** `git clone git@github.com:larioborges/easy-job-fill.git`
- **GitHub CLI:** `gh repo clone larioborges/easy-job-fill`

**NOTE:** You might need to install Git on your computer if it is not installed already.

### 3. Install [VSCode](https://code.visualstudio.com/) with Recommended Extensions (highly recommended)

1. [Download](https://code.visualstudio.com/download) and Install VSCode.

2. Open the workspace file `easy-job-fill.code-workspace` with VSCode - found in the root of the project.

   This workspace file has editor configurations, recommended extensions and the relevant configurations for those extensions.

3. Go to the extensions tab and install the workspace recommended extensions to ensure easier coding and uniform formatting; making project setup easier and team coheasion better.

4. When working on this project always open the workspace file to ensure you get these benefits.

### 4. Install Dependencies

1. Go to the root directory of the project in the terminal.

2. Type `bun install` to install the project dependencies (node_modules).

### 5. Configure Netlify via the Netlify CLI (optional)

The codebase is set up to be hosted on, and deploy to Netlify.

The Netlify CLI is used to link the git repo to Netlify, and any pushes to master will redploy the staging link (that is how it is curently configured).

Pull requests to master also do build checks with Netlify.

If you need to set up the Netlify hosting environment then follow [this guide](https://docs.astro.build/en/guides/deploy/netlify/) to using the Netlify CLI.

AstroJS uses [the Netlify Adapter](https://docs.astro.build/en/guides/integrations-guide/netlify/) to integrate into Netlify.

### 6. Run Project Locally

All commands below are run from the root directory in the terminal./

1. To run the dev server (hot reloading, SSR server) locally run the command `bun run dev:local`

2. To build the static website locally run the command `bun run build:local`. To the preview and run the statically generated website locally execute `bun run preview:local`.

### 7. Configuring the Project Build Using Env Variables

There are 2 important environment variables that can be set which controls how this project runs:

1. **NETLIFY:** when set to `'disabled'` the Netlify adapter is not used. To preview a build locally this needs to be disabled.

2. **ROBOTS:** when robots is set to `'on'` the robots.txt file is generated.

## 🚀 Project Structure

Inside of your project, you'll see the following folders and files:

```text
/
├── public/
│   └── Contains assets which are not optimized by Astro
├── src/
│   ├── assets/
│   │   └── Assets which will be optimized and bundled by Astro
├── ├── components/
│   │   └── Component files, at this stage only Astro components
├── ├── constants/
│   │   └── A centralised place for all constants
├── ├── data/
│   │   └── The content of the website is stored here and passed to the relevant components
├── ├── layouts/
│   │   └── Astro Layouts
├── ├── pages/
│   │   └── Astro Pages
├── ├── store/
│   │   └── Store functionality using nanostores
├── ├── styles/
│   │   └── Shared styles
│   └── types/
│   |   └── Shared TypeScript types
├── Various configuration files
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [the Astro project structure documentation](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, using the termal application:

| Command                 | Action                                                                                            |
| :---------------------- | :------------------------------------------------------------------------------------------------ |
| `bun install`           | Installs dependencies                                                                             |
| `bun run dev`           | Starts local dev server at `localhost:4321`                                                       |
| `bun run dev`           | Starts local dev server at `localhost:4321` (local meaning excluding the Netlify adapter config)  |
| `bun run build`         | Build your production site to `./dist/`                                                           |
| `bun run build:local`   | Build your local site to `./dist/` (local meaning excluding the Netlify adapter config)           |
| `bun run preview:local` | Preview your build locally, before deploying (local meaning excluding the Netlify adapter config) |
| `bun run lint`          | Lint your code using BiomeJS                                                                      |
| `bun run lint:fix`      | Lint and auto fix your code using BiomeJS                                                         |
| `bun run lint:fixall`   | Lint and auto fix your code using BiomeJS and Prettier                                            |
| `bun run format:astro`  | Prettier format astro files using Astro language server                                           |
| `bun astro ...`         | Run CLI commands like `astro add`, `astro check`                                                  |
| `bun astro -- --help`   | Get help using the Astro CLI                                                                      |

## Response Headers

Since this is a static website, there is no web server with which you can modify the response headers. In order to modify the response headers, edge lamdas will have to be used in your hosting envioronment.

The current staging environment is in [Netlify](https://app.netlify.com/) and the netlify config demonstrates well implemented cache and security headers.

Either use [Netlify](https://app.netlify.com/) to host this website, or implement the same (or better) response headers in the hosting platform of choice.

### Security Headers

Security headers have been implemented to prevent certain malicious attacks.

The security headers can be found in the netlify.toml file in the root of the project, and can also be seen below.

```
Content-Security-Policy = '''
    frame-ancestors 'self',
    object-src 'none',
    connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com,
    script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com,
    img-src 'self' https://*.analytics.google.com https://*.google-analytics.com https://*.googletagmanager.com https://images.ctfassets.net,
		require-trusted-types-for 'script'
    '''
Cross-Origin-Opener-Policy = "same-origin"
Referrer-Policy = "no-referrer"
Strict-Transport-Security = '''
    max-age=63072000,
    includeSubDomains,
    preload
    '''
X-Content-Type-Options = "nosniff"
X-DNS-Prefetch-Control = "on"
X-Frame-Options = "SAMEORIGIN"
X-XSS-Protection = '''
    1,
    mode=block'''
```

### Cache Headers

Assets that are downloaded by the web page should not only be cached by the CDN, but also by the browser. In order for the browser to cache files the appropriate response headers need to be set for certain files.

The cache headers can be found in the netlify.toml file in the root of the project, and can also be seen below.

```
Cache headers for files types:
- Styles - css
- Scripts - js, ts
- Images - webp, jpg, jpeg, png
- Fonts - ttf, otf, woff, woff2, eot

Cache-control = '''
    public,
    max-age=31536000,
    immutable
    '''

Cache control for HTML Pages (i.e. */ routes, 5 minutes):
Cache-control = '''
		public,
    max-age=300,
    must-revalidate
		'''
```

## 👀 Future Considerations

### Dockerize the Project

Using [Docker](https://docker.com/) to have an isolated containerised environment solves the following issues:

- Ensures project compatibility out the box cross-platform and -hardware
- Easier development environment setup
- Isolated dev environment reduces interference with your computers software. Hassles like switching node version between projects or managing multiple datanases will not be necessary.
- Allows easier deployments in modern hosting environments.

See [Build your Astro site with Docker](https://docs.astro.build/en/recipes/docker/) for implementation details.

### Are Reactive Components and State Required?

Astro components/templates are non-reactive and don't have state. If you are finding the need to implement a lot of business logic which uses shared state and UI which rerenders when props change then a UI Framework would be advised.

Astro components can contain a mix of any UI framework components - but the catch is the framework component can't contain Astro. E.g. An Astro component can contain a React component, but a React component can't contain an Astro component.

See [@astrojs/react](https://docs.astro.build/en/guides/integrations-guide/react/) for React implementation details (as an example).

### Page Routing

If your site has multiple pages and you desire SPA-like rerouting as opposed to URL redrects you have 3 options:

1. You can use the [Astro Client Router](https://docs.astro.build/en/reference/modules/astro-transitions/#clientrouter-) for page transitions.

2. You can integrate a front-end framework like [React](https://react.dev/) and use the [React Router](https://reactrouter.com/) (as an example).

3. You can implement your own routing using the browsers latest and greatest functionality (this solution will then work anywhere). See [The View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) and [The Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/navigate) for more details
