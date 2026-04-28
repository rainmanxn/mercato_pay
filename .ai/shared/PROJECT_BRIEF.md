# Project Brief — Mercato Pay

## What this repository is

Mercato Pay is a payment-platform-oriented monorepo.

Today the repository contains a minimal Express API bootstrap in `apps/mercato-api`. The broader direction includes a marketplace domain, payment flows, and supporting web/shared packages, but those pieces are not built yet.

## Current target

Build the project incrementally without lying about maturity:

- keep bootstrap code clean and reviewable;
- add platform foundations before feature sprawl;
- preserve room for payments, auth, webhooks, idempotency, and observability;
- keep the repo explainable to another engineer at every step.

## Domain direction

Planned domain areas include:

- users and roles;
- products and catalog;
- carts and checkout;
- orders and payments;
- webhooks and background processing;
- shared validation/types across packages.

## Non-goals for current work

- do not pretend the web app already exists;
- do not document infrastructure that is not in the repo yet;
- do not add abstractions only because they may be useful later.
