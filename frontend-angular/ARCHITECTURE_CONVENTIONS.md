# Angular 22 Architecture Conventions & Coding Standards

This document establishes the mandatory architectural rules and standards for the `frontend-angular/` application. All contributors, agents, and automation tools must adhere strictly to these principles across all development phases.

---

## 1. Standalone Architecture & Default Standalone Rule

- **Standalone by Default (Omit `standalone: true`):**
  - In Angular 22, components, directives, and pipes are standalone by default.
  - Specifying `standalone: true` in `@Component`, `@Directive`, or `@Pipe` decorators is redundant boilerplate and is strictly forbidden.
  - Explicitly import only the required components, directives, and modules in the `imports: [...]` array.
- **No NgModules for Features:**
  - Feature modules (`@NgModule`) are obsolete and forbidden. Route-level lazy loading must point directly to standalone component imports via `loadComponent: () => import(...)`.

---

## 2. Eradication of Template-Driven Forms (`FormsModule` & `[(ngModel)]`)

- **Strict Prohibition of `FormsModule` & `[(ngModel)]`:**
  - `FormsModule` and template-driven two-way bindings (`[(ngModel)]`, `(ngModelChange)`) are strictly forbidden across the codebase.
- **Allowed Form Paradigms:**
  1. **Strongly-Typed Reactive Forms (`ReactiveFormsModule`):**
     - Use `FormGroup`, `FormControl`, and `FormArray` with explicit type parameters or non-nullable options.
     - Bind controls in templates using `[formGroup]`, `formControlName="..."`, or direct control binding `[formControl]="ctrl"`.
  2. **Reactive Angular Signals (`signal()`):**
     - For simple filter/toggle fields not requiring validation groups, bind via one-way value and event: e.g. `[value]="field()"` and `(input)="field.set($event.target.value)"`.

---

## 3. Strict Native Control Flow & Modern Angular 22 Syntax

- **Built-in Control Flow is Mandatory:**
  - Use `@if (condition) { ... } @else if (condition) { ... } @else { ... }` for conditional rendering.
  - Use `@for (item of items; track item.id) { ... } @empty { ... }` for looping. A unique `track` property is always required.
  - Use `@switch (value) { @case (x) { ... } @default { ... } }` for discrete branching.
- **Legacy Directives are Forbidden:**
  - Never import or use `CommonModule`.
  - Never use structural directives `*ngIf`, `*ngFor`, `*ngSwitch`, `*ngSwitchCase`, or `*ngSwitchDefault`.

---

## 4. Modern Dependency Injection (`inject()`)

- **Strict Prohibition of Constructor Injection:**
  - Do NOT declare dependencies as constructor parameters: e.g., `constructor(private myService: MyService) {}` is strictly forbidden.
- **`inject()` Function Mandatory:**
  - Services, guards, interceptors, and components must initialize dependencies as class field properties using `private readonly myService = inject(MyService);`.
  - Use functional router guards (`CanActivateFn`) and functional HTTP interceptors (`HttpInterceptorFn`) utilizing `inject()`.

---

## 5. Reactivity & State Management via Signals

- **Angular Signals:**
  - Hold component and service mutable state in `signal<T>()`.
  - Derive read-only state using `computed()`.
  - Avoid calling methods or functions directly inside templates for derived values; bind directly to signals or computed values (e.g., `user()?.name`).
- **RxJS / Signal Interoperability:**
  - Where HTTP calls or external event streams produce Observables, convert to signals via `toSignal()` when appropriate, or pipe through structured RxJS operators and update internal signals.

---

## 6. Dedicated Artifact Folders & File Separation (Strict 1 Artifact = 1 Folder Rule)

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

## 7. Schematics Enforcement

The Angular CLI schematics in `angular.json` are permanently configured to enforce these standards:
- Component: `style: "css"`, `inlineTemplate: false`, `inlineStyle: false`, `skipTests: false`, `flat: false`
- Service: `skipTests: false`, `flat: false`
- Guard: `skipTests: false`, `flat: false`
- Interceptor: `skipTests: false`, `flat: false`

