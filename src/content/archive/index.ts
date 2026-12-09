/**
 * Archived question revisions.
 *
 * Assignments store the exact version of each question. When a question that has
 * already been assigned needs a change that affects its numbers or answers:
 *   1. Copy its current file here, e.g. archive/ibp-a1-train-acceleration-v2.ts,
 *      and change its imports from '../../../engine/...' to '../../engine/...'.
 *   2. Import it below and add it to ARCHIVED_REVISIONS.
 *   3. Edit the original question and increase its `version`.
 * Old assignments then keep showing exactly the revision their students saw.
 */
import type { AnyTemplate } from '../../engine/types';
import IbpE5HrDiagramV1 from './ibp-e5-hr-diagram-v1';
import UmpT5IsotopeGeneratorV1 from './ump-t5-isotope-generator-v1';
import UmpT7KelvinHelmholtzV1 from './ump-t7-kelvin-helmholtz-v1';
import IbpE2ComptonScatteringV1 from './ibp-e2-compton-scattering-v1';
// Build 59f80b0 changed these four without raising their versions: its revisions are
// also version 1, tagged build 'r6' (store/migrate.ts works out which one an assignment used).
import IbpE5HrDiagramV1R6 from './ibp-e5-hr-diagram-v1-r6';
import UmpT5IsotopeGeneratorV1R6 from './ump-t5-isotope-generator-v1-r6';
import UmpT7KelvinHelmholtzV1R6 from './ump-t7-kelvin-helmholtz-v1-r6';
import IbpE2ComptonScatteringV1R6 from './ibp-e2-compton-scattering-v1-r6';
import IbppA5ValleyLinearizationV1 from './ibpp-a5-valley-linearization-v1';
import IbppA5CutStringTangentV1 from './ibpp-a5-cut-string-tangent-v1';
import IbpA1WalkDisplacementV1 from './ibp-a1-walk-displacement-v1';
import ApcmU3DotProductV1 from './apcm-u3-dot-product-v1';
import Up1T3DotProduct3dV1 from './up1-t3-dot-product-3d-v1';
import UmpT7KelvinHelmholtzV2 from './ump-t7-kelvin-helmholtz-v2';
import IbppD5TidalGradientV1 from './ibpp-d5-tidal-gradient-v1';
import IbpE1RutherfordScatteringV1 from './ibp-e1-rutherford-scattering-v1';
import IbpE3DecayEquationsV1 from './ibp-e3-decay-equations-v1';
import IbppD4MillikanStatisticsV1 from './ibpp-d4-millikan-statistics-v1';
import IbppA4RandomLaunchAngleV1 from './ibpp-a4-random-launch-angle-v1';
import IbpD2MillikanDropV1 from './ibp-d2-millikan-drop-v1';
import IbpE4ModeratorV1 from './ibp-e4-moderator-v1';
import ApcmU3VariableForceV1 from './apcm-u3-variable-force-v1';
import IbpC5GalaxyRedshiftV1 from './ibp-c5-galaxy-redshift-v1';
import IbpB2WarmerEarthV1 from './ibp-b2-warmer-earth-v1';
import IbpC3SlitEnvelopeV1 from './ibp-c3-slit-envelope-v1';
import IbpC3GratingDiscV1 from './ibp-c3-grating-disc-v1';
import IbpA3DataCentreV1 from './ibp-a3-data-centre-v1';
import IbpE5StarFusionV1 from './ibp-e5-star-fusion-v1';
import IbppE4BalmerRegressionV1 from './ibpp-e4-balmer-regression-v1';
import IbppD4SelectorNormalV1 from './ibpp-d4-selector-normal-v1';
import IbppA5CutStringTangentV2 from './ibpp-a5-cut-string-tangent-v2';
import IbppE5ComptonAngleV1 from './ibpp-e5-compton-angle-v1';
import IbppE5BrightnessLinearV1 from './ibpp-e5-brightness-linear-v1';
import IbppE5DecayChainOdeV1 from './ibpp-e5-decay-chain-ode-v1';
import IbppE4LifetimeDistributionV1 from './ibpp-e4-lifetime-distribution-v1';
import IbpC1BuoyGraphV1 from './ibp-c1-buoy-graph-v1';
import IbpC3RippleTankRefractionV1 from './ibp-c3-ripple-tank-refraction-v1';
import IbpC5TrainBellV1 from './ibp-c5-train-bell-v1';
import IbppE4PhotoelectricRegressionV1 from './ibpp-e4-photoelectric-regression-v1';
import IbpD4LenzMagnetV1 from './ibp-d4-lenz-magnet-v1';
import IbpD4FaradayGraphV1 from './ibp-d4-faraday-graph-v1';
import IbpD2ChargingAndFieldsV1 from './ibp-d2-charging-and-fields-v1';

export const ARCHIVED_REVISIONS: AnyTemplate[] = [
  IbpE5HrDiagramV1,
  UmpT5IsotopeGeneratorV1,
  UmpT7KelvinHelmholtzV1,
  IbpE2ComptonScatteringV1,
  IbpE5HrDiagramV1R6,
  UmpT5IsotopeGeneratorV1R6,
  UmpT7KelvinHelmholtzV1R6,
  IbpE2ComptonScatteringV1R6,
  IbppA5ValleyLinearizationV1,
  IbppA5CutStringTangentV1,
  IbpA1WalkDisplacementV1,
  ApcmU3DotProductV1,
  Up1T3DotProduct3dV1,
  UmpT7KelvinHelmholtzV2,
  IbppD5TidalGradientV1,
  IbpE1RutherfordScatteringV1,
  IbpE3DecayEquationsV1,
  IbppD4MillikanStatisticsV1,
  IbppA4RandomLaunchAngleV1,
  IbpD2MillikanDropV1,
  IbpE4ModeratorV1,
  ApcmU3VariableForceV1,
  IbpC5GalaxyRedshiftV1,
  IbpB2WarmerEarthV1,
  IbpC3SlitEnvelopeV1,
  IbpC3GratingDiscV1,
  IbpA3DataCentreV1,
  IbpE5StarFusionV1,
  IbppE4BalmerRegressionV1,
  IbppD4SelectorNormalV1,
  IbppA5CutStringTangentV2,
  IbppE5ComptonAngleV1,
  IbppE5BrightnessLinearV1,
  IbppE5DecayChainOdeV1,
  IbppE4LifetimeDistributionV1,
  IbpC1BuoyGraphV1,
  IbpC3RippleTankRefractionV1,
  IbpC5TrainBellV1,
  IbppE4PhotoelectricRegressionV1,
  IbpD4LenzMagnetV1,
  IbpD4FaradayGraphV1,
  IbpD2ChargingAndFieldsV1,
];
