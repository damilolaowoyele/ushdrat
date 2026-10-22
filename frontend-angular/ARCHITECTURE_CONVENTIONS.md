# Angular 22 Architecture Conventions & Coding Standards

This document establishes the mandatory architectural rules and standards for the `frontend-angular/` application. All contributors, agents, and automation tools must adhere strictly to these principles across all phases.

---

## 1. Native Control Flow & Modern Angular 22 Syntax

- **Built-in Control Flow is Mandatory:**
  - Use `@if (condition) { ... } @else if (condition) { ... } @else { ... }` for conditional rendering.
  - Use `@for (item of items; track item.id) { ... } @empty { ... }` for looping. A unique `track` property is always required.
  - Use `@switch (value) { @case (x) { ... } @default { ... } }` for discrete branching.
- **Legacy Directives are Forbidden:**
  - Never import or use `CommonModule`.
  - Never use structural directives `*ngIf`, `*ngFor`, `*ngSwitch`, `*ngSwitchCase`, or `*ngSwitchDefault`.
- **Standalone Components Only:**
  - All components, directives, and pipes must be standalone (`standalone: true` or default in Angular modern builds).
  - Explicitly import only the required modules/components in the `imports` array.

---

## 2. Reactivity & State Management via Signals

- **Angular Signals:**
  - Hold component and service mutable state in `signal()`.
  - Derive read-only state using `computed()`.
  - Avoid calling methods or functions directly inside templates for derived values; bind directly to signals or computed values (e.g., `user()?.name`).
- **RxJS / Signal Interoperability:**
  - Where HTTP calls or external event streams produce Observables, convert to signals via `toSignal()` when appropriate, or pipe through structured RxJS operators and update internal signals.

---

## 3. Dedicated Artifact Folders & File Separation (Strict 1 Artifact = 1 Folder Rule)

### A. Components: Exactly 4 Files Per Component
Every component must reside in its own dedicated kebab-case folder and consist of 4 distinct files:
1. `<name>.component.ts` — Component logic. Must use `templateUrl: './<name>.component.html'` and `styleUrl: './<name>.component.css'`.
2. `<name>.component.html` — External HTML template using modern control flow.
3. `<name>.component.css` — External stylesheet.
4. `<name>.component.spec.ts` — Co-located smoke and unit tests (`should create`, providing dependencies cleanly).

> **ZERO Inline Templates & Styles:** Inline `template: \`...\`` and inline `styles: [...]` are strictly prohibited application-wide.

> **Single Component Per File:** Never define more than one `@Component` class per file or folder.

### B. Core Services, Guards, and Interceptors
Every service, guard, and interceptor must reside in its own dedicated subfolder with its implementation file and co-located `.spec.ts` file:
- **Services:** `<name>-service/<name>.service.ts` + `<name>.service.spec.ts`
- **Guards:** `<name>-guard/<name>.guard.ts` + `<name>.guard.spec.ts`
- **Interceptors:** `<name>-interceptor/<name>.interceptor.ts` + `<name>.interceptor.spec.ts`

---

## 4. Schematics Enforcement

The Angular CLI schematics in `angular.json` are permanently configured to enforce these standards:
- Component: `style: "css"`, `inlineTemplate: false`, `inlineStyle: false`, `skipTests: false`, `flat: false`
- Service: `skipTests: false`, `flat: false`
- Guard: `skipTests: false`, `flat: false`
- Interceptor: `skipTests: false`, `flat: false`
