# Changelog

## [0.12.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.11.1...inventory-ware-v0.12.0) (2026-12-01)


### Features

* **print:** QR quick links at /i/&lt;id&gt; with origin checks ([#82](https://github.com/make-ware/inventory-ware/issues/82)) ([a3bdf4d](https://github.com/make-ware/inventory-ware/commit/a3bdf4d2c9f10d9de4fc517f5e2612a1ff5d8aa7))

## [0.11.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.11.0...inventory-ware-v0.11.1) (2026-12-01)


### Bug Fixes

* **print:** make the small 57x32 mm label's ids readable ([#80](https://github.com/make-ware/inventory-ware/issues/80)) ([3732214](https://github.com/make-ware/inventory-ware/commit/37322149156ffd9149e918c24b5fd6cf1e24505b))

## [0.11.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.10.0...inventory-ware-v0.11.0) (2026-12-01)


### Features

* **print:** metric 57x32 mm small label with item details and print date ([#78](https://github.com/make-ware/inventory-ware/issues/78)) ([4e82415](https://github.com/make-ware/inventory-ware/commit/4e82415c735190b2d83f58e029c97d56b00bacd8))

## [0.10.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.9.0...inventory-ware-v0.10.0) (2026-11-30)


### Features

* **print:** add Dymo 30334 (2.25x1.25in) label format ([#75](https://github.com/make-ware/inventory-ware/issues/75)) ([8cc311f](https://github.com/make-ware/inventory-ware/commit/8cc311fd84aecf789e9c125d062031a4c196a3b4))

## [0.9.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.8.0...inventory-ware-v0.9.0) (2026-09-22)


### Features

* **benchmark:** add yarn benchmark harness for LLM image analysis ([142ef42](https://github.com/make-ware/inventory-ware/commit/142ef42dfda39675838211eb7bb9c628b5865801))
* **benchmark:** add yarn benchmark harness for LLM image analysis ([ff362cd](https://github.com/make-ware/inventory-ware/commit/ff362cd4c00d9cad7b2e9b4d1c7855e22144bb2b))
* **benchmark:** store scores only, drop raw runs from reports ([ea5d279](https://github.com/make-ware/inventory-ware/commit/ea5d2799eeabac5d7b7e97fb6b5877d1224b4f79))
* **items:** currency support for value fields ([ad1e617](https://github.com/make-ware/inventory-ware/commit/ad1e617c4fce9672a9d47e98ab2eca1378ab2c41))
* **items:** dual authoritative/suggested value fields ([8211dac](https://github.com/make-ware/inventory-ware/commit/8211dac9a4790f7fa8340b3abd8810810cab86a9))
* **items:** dynamic Print Items [N] export labels ([4801f0d](https://github.com/make-ware/inventory-ware/commit/4801f0db0ecdc18c702a8efbe97dfd4d5972a302))
* **items:** filter-aware PDF export ([eb0281f](https://github.com/make-ware/inventory-ware/commit/eb0281fe26e01fe9b0b6cbbf5108350056b48e33))
* **items:** filter-aware PDF export ([4d1d42f](https://github.com/make-ware/inventory-ware/commit/4d1d42fa26321c49bffa87b0269eca55953b3d25))
* **items:** manual estimated value with AI suggestion and currency support ([5cfd181](https://github.com/make-ware/inventory-ware/commit/5cfd181c5ef5aabe36ebf215cac7e9dc6a47bf80))
* **items:** manual estimatedValue with AI_ESTIMATE_VALUE suggestion flag ([aefa8ca](https://github.com/make-ware/inventory-ware/commit/aefa8ca7f5581362af1a46d35e2e0553f257c6c6))
* **items:** unified Print dialog for summaries and labels ([a8029fe](https://github.com/make-ware/inventory-ware/commit/a8029fec15fe92773f1ffe65df927e01cdb2a4f4))
* TanStack Query migration — ship all 7 slices ([c92efdf](https://github.com/make-ware/inventory-ware/commit/c92efdf716fcc343c97d447bf393ef26443807fc))
* **webapp:** back containers and detail pages with TanStack queries ([97c0d5d](https://github.com/make-ware/inventory-ware/commit/97c0d5d5dea25794a9928ecb128a4050ca13917f))
* **webapp:** back images and the category library with TanStack queries ([f4f1789](https://github.com/make-ware/inventory-ware/commit/f4f17897aabba98040fa1c7934cd99ab83b3472c))
* **webapp:** back the items list with a TanStack infinite query ([5024563](https://github.com/make-ware/inventory-ware/commit/50245638703f53282d7ee93520872e27d794dc15))
* **webapp:** keep the inventory lists live over PocketBase realtime ([3640579](https://github.com/make-ware/inventory-ware/commit/364057913f79c04fcf905f1606b572aaed5d016f))
* **webapp:** make inventory writes optimistic through TanStack mutations ([b95b39a](https://github.com/make-ware/inventory-ware/commit/b95b39a1d948c20c3b7fe4c1596e20b7373aa7ec))


### Bug Fixes

* add protected routes ([a167587](https://github.com/make-ware/inventory-ware/commit/a1675874747318f803d1cabc81548386e223f9e2))
* create universal printer dialogue ([964a20f](https://github.com/make-ware/inventory-ware/commit/964a20f4ba18fe65fb6270bc5e34fe9021024e1a))
* **items:** label value fields in item history ([d824f19](https://github.com/make-ware/inventory-ware/commit/d824f19ee28a37c25d4218f8329203a1753ddd20))
* **print:** read item value fields from the merged schema ([344165e](https://github.com/make-ware/inventory-ware/commit/344165ea91698f3e9e369a0d99743c702193f1ed))
* **webapp:** restore the async item picker on the container page ([68a54e3](https://github.com/make-ware/inventory-ware/commit/68a54e31b103d3ab185587029016b232481659e8))

## [0.8.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.7.0...inventory-ware-v0.8.0) (2026-08-25)


### Features

* **ai:** reuse-first labeling prompt, larger vocabulary, experimental tool loop ([dee69c5](https://github.com/make-ware/inventory-ware/commit/dee69c54f41d97488b9b5f3634b2eab1bd10ee9d))
* async typeahead with LIKE search, container filter and infinite scroll ([496206c](https://github.com/make-ware/inventory-ware/commit/496206c9bfbd017bb6709eb358a8617e47209951))
* improve AI labeling prompts, expand categories and add experimental tool loop ([4fb8128](https://github.com/make-ware/inventory-ware/commit/4fb8128cb77da6ce287558a67ef494a1ba3fb5fb))
* **webapp:** async typeahead with LIKE search, container filter and infinite scroll ([e33f164](https://github.com/make-ware/inventory-ware/commit/e33f164778f295740291c891757cd718c3639001))


### Bug Fixes

* improve async selectors ([97e53f6](https://github.com/make-ware/inventory-ware/commit/97e53f6e27edb16cc58cc34ead25ef250f1be14f))
* make item/container update forms actually submit (closes [#57](https://github.com/make-ware/inventory-ware/issues/57)) ([528fc25](https://github.com/make-ware/inventory-ware/commit/528fc252a44d8dd841afe04d01e4af91b90660f1))
* make item/container update forms actually submit (closes [#57](https://github.com/make-ware/inventory-ware/issues/57)) ([69589c5](https://github.com/make-ware/inventory-ware/commit/69589c564a70182a0647051872949a0a335f61b3))
* repair label generation ([0487ebe](https://github.com/make-ware/inventory-ware/commit/0487ebe886b23ea8361f2e75141432baaedb7bf6))
* **webapp:** actually clear ContainerRef when removing an item ([367478a](https://github.com/make-ware/inventory-ware/commit/367478a6e925402fb4ef8f89f314f07ee1f43912))
* **webapp:** move label generation route to /api-next, guard the /api namespace ([f6091f9](https://github.com/make-ware/inventory-ware/commit/f6091f9409dde39913a6f1a885b601c6c434afd6))

## [0.7.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.6.2...inventory-ware-v0.7.0) (2026-08-23)


### Features

* auto-generate a PocketBase superuser on clean-slate first run ([088170f](https://github.com/make-ware/inventory-ware/commit/088170f7d1086ad3c9178956a1f90d3d5618c084))


### Bug Fixes

* auto-generate PocketBase superuser on clean slate ([f9df160](https://github.com/make-ware/inventory-ware/commit/f9df160a8a00667333709753277debfc1ca609e6))

## [0.6.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.6.1...inventory-ware-v0.6.2) (2026-08-17)


### Bug Fixes

* make page layouts and CTAs mobile friendly ([bb1676e](https://github.com/make-ware/inventory-ware/commit/bb1676e5beac46f8b803f2b13e19084f2e7b666d))

## [0.6.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.6.0...inventory-ware-v0.6.1) (2026-08-17)


### Bug Fixes

* increase image max size ([4657ebf](https://github.com/make-ware/inventory-ware/commit/4657ebf454c3488ee44e34583c2993e4c2d0a920))

## [0.6.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.5.2...inventory-ware-v0.6.0) (2026-08-17)


### Features

* **webapp:** add an AI provider configuration resolver ([110a713](https://github.com/make-ware/inventory-ware/commit/110a713e0bf2fee79e1838d8bf5bf3c63ab26d77))
* **webapp:** return a structured 503 when no AI provider is configured ([aa65ad4](https://github.com/make-ware/inventory-ware/commit/aa65ad461831f77300404cc95fa9ed19110d9ab1))
* **webapp:** route model construction through a provider registry ([f33c084](https://github.com/make-ware/inventory-ware/commit/f33c084a66c1d8d0211dcea9020e3a9f539fb7e4))


### Bug Fixes

* **webapp:** emit well-formed base64 data URLs for image analysis ([2f6cde9](https://github.com/make-ware/inventory-ware/commit/2f6cde9a2882c347d5555386c48388536a6df957))
* **webapp:** emit well-formed base64 data URLs for image analysis ([dd25fcf](https://github.com/make-ware/inventory-ware/commit/dd25fcf2b8823218f4427563f6cac336965aa270))

## [0.5.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.5.1...inventory-ware-v0.5.2) (2026-08-16)


### Bug Fixes

* deploy to docker hub ([972548d](https://github.com/make-ware/inventory-ware/commit/972548d8057ccec72ab5af6af31d56e75ea899c1))

## [0.5.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.5.0...inventory-ware-v0.5.1) (2026-08-16)


### Bug Fixes

* update CLI shape ([9f814e6](https://github.com/make-ware/inventory-ware/commit/9f814e62a2c12b0b18beb99cbc1eb93da95c4544))

## [0.5.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.4.3...inventory-ware-v0.5.0) (2026-07-30)


### Features

* add iw CLI workspace ([2fedbcd](https://github.com/make-ware/inventory-ware/commit/2fedbcd60505cedf137eb990ff71941ca536a35f))
* add iw CLI workspace ([67c3c6f](https://github.com/make-ware/inventory-ware/commit/67c3c6f419fe965bed2917874f6663c187072cae))
* **cli:** use a single APP_URL for the application ([9c893dc](https://github.com/make-ware/inventory-ware/commit/9c893dcdb6feb461f6bedb812899a9fb05f35756))

## [0.4.3](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.4.2...inventory-ware-v0.4.3) (2026-06-05)


### Bug Fixes

* add env for ai models ([e9e0ef5](https://github.com/make-ware/inventory-ware/commit/e9e0ef5a5cd0b7260e3d1c7405268483923a7a23))

## [0.4.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.4.1...inventory-ware-v0.4.2) (2026-05-05)


### Bug Fixes

* add upsert logic ([8805f6e](https://github.com/make-ware/inventory-ware/commit/8805f6ef8533a40667d22634a13955a723980bd2))
* migration ([5aedf4e](https://github.com/make-ware/inventory-ware/commit/5aedf4e6c41270ca358ffd19f2a7f2c7068dda96))

## [0.4.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.4.0...inventory-ware-v0.4.1) (2026-04-22)


### Bug Fixes

* crash on build ([cfd90b5](https://github.com/make-ware/inventory-ware/commit/cfd90b5f27c7218450000d0ad90c70e6c0c5283a))
* fix ci error ([c912ee7](https://github.com/make-ware/inventory-ware/commit/c912ee7bb683e9aa5e0f7b2cc9644b123840b0b4))

## [0.4.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.3.2...inventory-ware-v0.4.0) (2026-02-23)


### Features

* add label generator for items and containers ([3d97693](https://github.com/make-ware/inventory-ware/commit/3d97693ddd56ebf4be204c711fd74997588b9130))
* allow clearing and cancelling upload queue ([ea590b3](https://github.com/make-ware/inventory-ware/commit/ea590b35aa703f9eff00eae2dc617fc758ebb8fd))
* allow clearing and cancelling upload queue ([3237aad](https://github.com/make-ware/inventory-ware/commit/3237aad1b00a2c11ac75453b39629f640b7176a3))

## [0.3.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.3.1...inventory-ware-v0.3.2) (2026-01-26)


### Bug Fixes

* update to use typegen ([2a90f04](https://github.com/make-ware/inventory-ware/commit/2a90f04901687f46de71025225d8f693de84617a))

## [0.3.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.3.0...inventory-ware-v0.3.1) (2026-01-25)


### Bug Fixes

* remove console logs and unused variables ([91d357d](https://github.com/make-ware/inventory-ware/commit/91d357d3340d699a340ff273040eb8e56b0ddfa0))
* remove console logs and unused variables ([236a0aa](https://github.com/make-ware/inventory-ware/commit/236a0aabdfc0593048ae344630525623c79078e8))
* update schema container ([7d23dfa](https://github.com/make-ware/inventory-ware/commit/7d23dfa715c05d5da5775beb60da5a49bd9c061c))

## [0.3.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.2.3...inventory-ware-v0.3.0) (2026-01-24)


### Features

* **perf:** parallelize file uploads with concurrency limit ([bb56c8d](https://github.com/make-ware/inventory-ware/commit/bb56c8dd9cf304a16d51c6623f4b1285f5984108))
* replace native confirm dialogs with custom modal ([83e0f38](https://github.com/make-ware/inventory-ware/commit/83e0f386d97bc9fffb8dd05f28fda6ff8a20304b))


### Bug Fixes

* add parallel image processing ([89afcf1](https://github.com/make-ware/inventory-ware/commit/89afcf1c19b109c5e7cd7b3f7f1434f0f57b789d))


### Performance Improvements

* **webapp:** optimize CroppedImageViewer image loading ([9d4f496](https://github.com/make-ware/inventory-ware/commit/9d4f496be0905875486a015838c0395e2d39618c))

## [0.2.3](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.2.2...inventory-ware-v0.2.3) (2026-01-24)


### Bug Fixes

* clear lint warnings ([983bf0c](https://github.com/make-ware/inventory-ware/commit/983bf0c99b14584962813374c0d8d9c190bc7b2a))

## [0.2.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.2.1...inventory-ware-v0.2.2) (2026-01-23)


### Bug Fixes

* broken deploy command ([bcd1c8e](https://github.com/make-ware/inventory-ware/commit/bcd1c8ea2784a16c59a6d0d128e56704fc3e9b6f))

## [0.2.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.2.0...inventory-ware-v0.2.1) (2026-01-23)


### Bug Fixes

* add hooksDir ([00e3fb3](https://github.com/make-ware/inventory-ware/commit/00e3fb365c184789395627ff7a1e98d64352daa9))

## [0.2.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.1.2...inventory-ware-v0.2.0) (2026-01-23)


### Features

* add dark mode support ([9944087](https://github.com/make-ware/inventory-ware/commit/9944087b6bec6ff231c5c6ca9b15413396284bac))
* add dark mode support ([8c687e2](https://github.com/make-ware/inventory-ware/commit/8c687e238a1fcf155f660845d1a164d73a96d414))


### Bug Fixes

* **docker:** explicitly set PocketBase migrations directory ([8f61702](https://github.com/make-ware/inventory-ware/commit/8f617026f6569b30d57f2389cb632c9a872db233))

## [0.1.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.1.1...inventory-ware-v0.1.2) (2026-01-23)


### Bug Fixes

* add tags to docker images ([f724376](https://github.com/make-ware/inventory-ware/commit/f7243762fc141d52ce657eaed69f1028dcc83fde))

## [0.1.1](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.1.0...inventory-ware-v0.1.1) (2026-01-23)


### Bug Fixes

* update documentation ([f831d76](https://github.com/make-ware/inventory-ware/commit/f831d76305ad8988da7b7712f209ff0b8f31f7b4))

## [0.1.0](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.0.2...inventory-ware-v0.1.0) (2026-01-23)


### Features

* add image viewer with bounding box editor ([d663bd5](https://github.com/make-ware/inventory-ware/commit/d663bd5ffc8f44c62d71b0a1d2d1bfb0c58daa3a))
* Add ItemHistory component to item details page ([5b980f4](https://github.com/make-ware/inventory-ware/commit/5b980f4b096259185a64de7fdec79a911051bf59))
* Add mobile support for bounding box editor and image cropping ([04b7de8](https://github.com/make-ware/inventory-ware/commit/04b7de89e42d2251362571c14c60abf2996439e1))
* update docker volumes ([7b39d06](https://github.com/make-ware/inventory-ware/commit/7b39d069e20e3b88a542e4ec5137f9c37e064939))


### Bug Fixes

* release please ([8dc86fd](https://github.com/make-ware/inventory-ware/commit/8dc86fd4771304ea11627daa7311f7f201e49c9c))
* release please ([2500716](https://github.com/make-ware/inventory-ware/commit/250071632782f4a21a5baadd52924dab44a43192))
* update bounding box displays ([b25864f](https://github.com/make-ware/inventory-ware/commit/b25864fd26e074823c2493d517f869bae63df159))
* update data model ([a054a56](https://github.com/make-ware/inventory-ware/commit/a054a56a05f3b52ecf96ebd89c05dfab4959807e))

## [0.0.2](https://github.com/make-ware/inventory-ware/compare/inventory-ware-v0.0.1...inventory-ware-v0.0.2) (2026-01-22)


### Bug Fixes

* update data model ([af98010](https://github.com/make-ware/inventory-ware/commit/af98010dd28872a6a4b902360e385e799429698e))
