# Performance observations

The current development server reported “Compiled successfully!” and “No issues found.” HTTP checks established the HTML and development JS were returned; no browser rendering, paint, layout shift, interaction latency, network waterfall or rerender measurement was available. No performance score or load test was run.

The prior F15.3 production build reported 294.79 kB main JavaScript gzip, 10.09 kB CSS and 1.79 kB additional chunk. These are historical build output, not a new F15.4 performance measurement. The development server emitted webpack-dev-server setup-middleware deprecation warnings; backend update requests emitted Mongoose `new` option deprecation warnings.
