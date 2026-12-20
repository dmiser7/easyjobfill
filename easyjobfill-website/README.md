# easyJOBFILL website

## Important directories:

<b>src/pages</b>: The actual layouts of each page or section on the web app (note that this directory cannot be placed in directory ui/)  
<b>src/ui/layouts</b>: Whole layouts for pages, like the container. In the case of this app, it's primarily the left bar layout, which is used by calling `Page.getLayout` at the bottom of page components  
<b>src/ui/section</b>: Individual UI elements within pages, like a card showing company information  
<b>src/ui/hooks</b>: Used for actions within the app, like opening up a dialog, saving settings, and running effects.  
<b>src/database/old/slices</b>: (Old; not used; use database/new instead) Used by thunks to store data into the Redux store  
<b>src/database/old/thunks</b>: (Old; not used; use database/new instead) Used by app to make requests and to store the data to the Redux store. Note that not all request are made through thunks, as not all types of data need to be saved, like a job list. Data like chat messages need to be saved and are therefore a thunk  

## Important files:

### Routing:

* The user gets automatically redirected to the log in page if going directly to "\<base_url>/" because of code in this file: src/pages/dashboard/index.js
* The user gets automatically redirected to the log in page if going directly to "\<base_url>/dashboard" because of code in this file: src/ui/layouts/dashboard/layout.js

### Layouts:

* The left navigation bar: src/ui/layouts/dashboard/vertical-layout/side-nav.js
* The company name in the left navigation bar: src/ui/layouts/dashboard/tenant-switch/tenant-switch.js 
* Run a horizontal menu bar rather than a vertical one: src/ui/layouts/dashboard/layout.js  
* Change the sections in the side bar: src/ui/layouts/dashboard/config.js  

### Components:

* The circle that shows up on the top right of the dashboard for the user's profile: src/ui/layouts/dashboard/account-button/account-button.js  
* The popup that shows up when you click on circle that shows up on the top right of the dashboard: src/ui/layouts/dashboard/account-button/account-popover.js  

### Styling:

* Application default styling settings: "colorPreset" in src/ui/contexts/settings/settings-context.js  
* Application general colors: src/ui/theme/colors.js  
* Change the styles of different UI components: src/ui/theme/base/*  
* Change the background color of the side bar in the dashboard: src/ui/layouts/dashboard/vertical-layout/side-nav.js  
* Change the logo image on top of the side bar in the dashboard: src/ui/layouts/dashboard/vertical-layout/side-nav.js  
* Set the width of the side bar in the dashboard: src/ui/layouts/marketing/side-nav.js  

## How to run:

```bash
npm run dev
# or
yarn dev
```

## Webapp source code notes:

* The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

* Can deploy on the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

* How to include an image in the UI:
```
<div>
    <img
        src="/assets/iconly/iconly-glass-paper.svg"
        width={48}
    />
</div>
```

## Framework notes:

This webapp is based on the Devias Kit Pro framework created by MUI (https://mui.com/store/items/devias-kit-pro/).

The extended license has been purchased for this framework. Here are the order details:

Order number:
97277
Date:
August 30, 2024
Email:
support@easyjobfill.com
Total:
$599.00
Payment method:
Credit / Debit Card
Downloads
Product Expires Download
Devias Kit Pro - Client and Admin Dashboard - Extended License August 31, 2025 Devias Kit Pro v7.1.0-Extended
Order details
Product Total
Devias Kit Pro - Client and Admin Dashboard - Extended License × 1
Vendor: Devias
License Type: Extended License
$599.00
Subtotal: $599.00
VAT: $0.00
Payment method: Credit / Debit Card
Total: $599.00

