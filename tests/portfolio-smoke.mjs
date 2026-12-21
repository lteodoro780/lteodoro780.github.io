// Use the same regression suite against the Pages root and frontend/build.
import run from '../frontend/tests/react-build-smoke.cjs';
await run('test-artifacts');
