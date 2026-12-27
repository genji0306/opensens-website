window.LAE_DATA = (function () {
  'use strict';
  var CTA = { text: 'Contact us to see the detailed model', href: 'mailto:steve@opensens.io?subject=LAE%20detailed%20model' };

  var phases = [
    { id: 'feed', name: 'Feed preparation', anchor: 'feed', section: 'lab-feed',
      text: 'Feed arrives in sealed containers, is logged and sampled, then drops by a static chute into an enclosed mill and moves on to automated dosing and conditioning. No robot arm moves in the process path.' },
    { id: 'sep', name: 'Extraction and separation', anchor: 'rackB', section: 'lab-sep',
      text: 'Stirred extraction racks and a column instrument split the stream into two group streams, Group A and Group B. Every drawn cell mixes, then settles into two visible liquid layers. A modular bay of ED and RDX (Redox Flow Extraction) modules then serves either group stream.' },
    { id: 'rec', name: 'Recovery and finishing', anchor: 'finish', section: 'lab-rec',
      text: 'Each product is recovered as a solid, dried and finished, and kept apart from the others.' },
    { id: 'qc', name: 'Quality control', anchor: 'qc', section: 'lab-qc',
      text: 'Liquid samples pass through a sample loop to in-line analysers; finished solids are checked on benchtop instruments. Sealed retained samples are kept for independent analysis.' }
  ];
  var ZONE_PHASE = { feed: 'feed', rackA: 'sep', column: 'sep', rackB: 'sep', bay: 'sep', finish: 'rec', qc: 'qc' };

  var units = {
    'feed-intake': ['feed', 'Feed intake', 'Sealed feed containers are registered on arrival and a retained portion of every lot is kept.'],
    'sample-carousel': ['feed', 'Sample carousel', 'Capped, labelled vials on a rotary plate hold retained portions of each lot. Sample management only.'],
    'feed-handoff': ['feed', 'Static feed handoff', 'A weighed lot drops through a hopper and a closed chute into the enclosed mill. A static handoff: no robot is needed.'],
    'mill': ['feed', 'Enclosed mill', 'Grinds feed inside a closed, interlocked cabinet with a viewing window.'],
    'doser': ['feed', 'Powder dosing station', 'A hopper and screw feeder dispense a portion inside a ventilated enclosure.'],
    'conditioner': ['feed', 'Conditioning vessel', 'A stirred vessel with head-plate ports, sample bottles and a touch panel. Settings are not shown.'],
    'sx-rack': ['rackA', 'Stirred extraction rack', 'Stirred glass cells suspended on a compact frame. Each cell mixes, then settles into a lighter layer over a denser one, with the boundary drawn. Liquids move only through tubing. Cells, levels and colours are illustrative.'],
    'sx-receivers': ['rackA', 'Rack receivers', 'Receiver bottles for the streams that leave the extraction rack.'],
    'mod-clmx': ['column', 'Column instrument', 'A compact instrument: a windowed column tower, a rotary valve and a fraction carousel. Illustrative; the method is not shown.'],
    'hx-rack': ['rackB', 'Settling column rack', 'Stirred chambers over long settling columns. Each column settles into a lighter layer over a denser one, with the boundary drawn. Illustrative.'],
    'hx-receivers': ['rackB', 'Group receivers', 'One receiver for the Group A stream and one for the Group B stream.'],
    'mod-bay': ['bay', 'Modular separation bay', 'ED and RDX (Redox Flow Extraction) modules sit on one shared manifold with identical docking plates, so either type can take any slot. An inlet selector takes the Group A or the Group B stream; an outlet diverter returns products to that group\'s receivers. Routes can be drawn serial, parallel or mixed; none is presented as better. One slot is kept open for an optional module.'],
    'mod-ed': ['bay', 'ED module', 'A generic plate-and-frame stack with its own power unit, on the standard docking plate shared by every module. Internals are not shown.'],
    'mod-rdx': ['bay', 'RDX module', 'RDX (Redox Flow Extraction): a generic stirred glass vessel beside a small cell stack, on the same docking plate as the ED module, so the two types can swap slots. Internals are not shown.'],
    'branch-a-receivers': ['bay', 'Group A product receivers', 'Products from the Group A stream, each kept apart.'],
    'branch-b-receivers': ['bay', 'Group B product receivers', 'Products from the Group B stream, each kept apart.'],
    'filter': ['finish', 'Filter station', 'Separates solid from liquid.'],
    'centrifuge': ['finish', 'Centrifuge', 'Separates fine solids that do not filter easily.'],
    'oven': ['finish', 'Drying oven', 'Dries recovered solids.'],
    'furnace': ['finish', 'Tube furnace', 'Heat treatment of dried solids. Settings are not shown.'],
    'sample-loop': ['qc', 'Sample loop', 'A selector valve, a sample loop and a small pump draw liquid from valved takeoffs; one line returns it (R) and one goes to labelled waste (W).'],
    'uvvis': ['qc', 'Flow-cell spectrometer', 'An in-line analyser with a flow cell fed by the sample loop.'],
    'raman': ['qc', 'Fibre-probe spectrometer', 'A second in-line analyser, reading a flow cell through a fibre probe.'],
    'edxrf': ['qc', 'Benchtop elemental analyser', 'Screens finished solids in sample cups.'],
    'sem-eds': ['qc', 'Tabletop electron microscope', 'Morphology and elemental mapping of finished solids.'],
    'assay-out': ['qc', 'Retained sample store', 'Sealed retained portions are kept for independent analysis.'],
    'qc-rack': ['qc', 'Product sample rack', 'Holds finished product samples.']
  };
  Object.keys(units).forEach(function (k) { var r = units[k]; units[k] = { id: k, scene: 'lab', stage: r[0], name: r[1], role: r[2] }; });
  units['control-wall'] = { id: 'control-wall', scene: 'lab', views: ['overview', 'sep', 'finish'], name: 'Darklab data wall', role: 'An event timeline and a closed-loop trace, driven by the same scene state as the drives, pumps and valves. Illustrative only: no values and no equipment control.' };
  units['mod-bay'].options = { set: 'route', label: 'Illustrative route', choices: [['serial', 'Serial'], ['parallel', 'Parallel'], ['mixed', 'Mixed']] };

  function plantSet(sc, k) {
    var big = sc === 'production', o = {};
    o[k + '-prep'] = ['feed', 'Feed preparation', big ? 'An unloading station, an enclosed mill and closed conditioning tanks under an access platform with stairs.' : 'A framed skid with an unloading station, an enclosed mill and closed conditioning tanks, reached by a step platform.'];
    o[k + '-sx'] = ['rackA', big ? 'Extraction trains' : 'Extraction skid', big ? 'Long closed mixer-settler trains running in straight parallel lines in a bund, inside a multi-level steel structure with grating walkways and a stair tower. Repetition is illustrative.' : 'See-through mixer-settlers on a framed skid, so the mixing zone and the settled layers can be watched; sample taps sit on the cells.'];
    o[k + '-clm'] = ['column', big ? 'Column skids' : 'Column skid', big ? 'Closed columns in a serviced frame with an access platform and a caged ladder.' : 'A compact column instrument on its own framed skid.'];
    o[k + '-grp'] = ['rackB', big ? 'Separation battery' : 'Separation skid', 'Stirred chambers over settling columns split the stream into the Group A and Group B streams, each to its own receiver. ' + (big ? 'An access platform with a caged ladder runs behind the chambers.' : 'A step platform with a ladder runs behind the chambers.')];
    o[k + '-bay'] = ['bay', 'ED / RDX bay', 'ED and RDX (Redox Flow Extraction) modules on identical docking plates along one shared manifold, so either type can take any slot. The inlet selector takes the Group A or the Group B stream; the outlet diverter returns products to that group\'s receivers. Routes are drawn serial, parallel or mixed; none is presented as better. ' + (big ? 'Enclosed modules are exchanged by a maintenance hoist.' : 'Open modules are easy to inspect and sample.')];
    o[k + '-ed'] = ['bay', 'ED module', (big ? 'An enclosed stack cabinet with its power cabinet beside it, exchanged by the bay hoist' : 'A generic open plate-and-frame stack with its own power cabinet') + ', on the standard docking plate shared by every module. Internals are not shown.'];
    o[k + '-rdx'] = ['bay', 'RDX module', 'RDX (Redox Flow Extraction). ' + (big ? 'A closed vessel with a top drive beside an enclosed cell stack' : 'A generic stirred glass vessel beside a small cell stack') + ', on the same docking plate as the ED module. Internals are not shown.'];
    o[k + '-recA'] = ['bay', 'Group A receivers', 'Products from the Group A stream, each kept apart' + (big ? ', in their own bunded room.' : ', on spill pallets.')];
    o[k + '-recB'] = ['bay', 'Group B receivers', 'Products from the Group B stream, each kept apart' + (big ? ', in their own bunded room.' : ', on spill pallets.')];
    o[k + '-solid'] = ['finish', 'Solids recovery', 'Generic filter press' + (big ? 'es on stands over a collecting belt.' : ' and dryer on a framed skid.')];
    if (big) o[k + '-dryer'] = ['finish', 'Dryer', 'Dries recovered solids before finishing.'];
    o[k + '-kiln'] = ['finish', 'Finishing kiln', 'A generic rotary kiln for heat treatment of dried solids.'];
    o[k + '-pack'] = ['finish', 'Packing', 'Fills sealed bags and holds them until quality control releases them. A retained solid sample is set aside in a closed container.' + (big ? ' A conveyor carries released product out to a product silo and the truck loading bays.' : '')];
    if (!big) { o[k + '-qc'] = ['qc', 'Quality control bench', 'An open, bench-style QC corner beside the roll-up door, with a fume hood. Liquid samples are carried across the open floor from the walk-up sampling points; retained solids come from packing.'];
      o[k + '-ctrl'] = [null, 'Control desk', 'A small open desk that runs the line as one autonomous system. Illustrative; no equipment control.']; return o; }
    o[k + '-qc'] = ['qc', 'Quality control laboratory', 'An independent laboratory with a solution side and a solids side. ' + (big ? 'Liquid samples arrive automatically by tube; retained solids arrive by belt from packing.' : 'Liquid samples are carried from the sampling points; retained solids come from packing.') + ' Shown with its roof cut away.'];
    o[k + '-ctrl'] = [null, 'Control room', 'Runs the line as one autonomous system. Illustrative; no equipment control.'];
    o[k + '-tanks'] = [null, 'Outdoor tank farm', 'Large bunded storage tanks outside the west end of the hall, linked to it by a pipe bridge. Contents are not shown.'];
    o[k + '-util'] = [null, 'Utilities', 'Generic cooling and compressed-air packages.'];
    o[k + '-scrub'] = [null, 'Vent scrubber', 'Cleans process vents before the stack.'];
    return o;
  }
  var SHORT = { prep: 'Feed preparation', sx: 'Extraction', clm: 'Columns', grp: 'Separation', bay: 'ED / RDX bay', ed: 'ED module', rdx: 'RDX module', recA: 'Group A receivers', recB: 'Group B receivers', solid: 'Recovery', dryer: 'Dryer', kiln: 'Finishing', pack: 'Packing', qc: 'Quality control' };
  [['pilot', 'p'], ['production', 'q']].forEach(function (s) {
    var set = plantSet(s[0], s[1]);
    Object.keys(set).forEach(function (k) { var r = set[k]; units[k] = { id: k, scene: s[0], stage: r[0], name: r[1], role: r[2], short: SHORT[k.slice(2)] }; });
  });
  units['p-bay'].options = units['q-bay'].options = units['mod-bay'].options;

  var tour = {
    lab: ['feed-intake', 'sample-carousel', 'feed-handoff', 'mill', 'doser', 'conditioner', 'sx-rack', 'sx-receivers', 'mod-clmx', 'hx-rack', 'hx-receivers',
      'mod-bay', 'mod-ed', 'mod-rdx', 'branch-a-receivers', 'branch-b-receivers', 'filter', 'centrifuge', 'oven', 'furnace', 'sample-loop', 'uvvis', 'raman', 'edxrf', 'sem-eds', 'assay-out', 'qc-rack',
      'control-wall'],
    pilot: ['p-prep', 'p-sx', 'p-clm', 'p-grp', 'p-bay', 'p-ed', 'p-rdx', 'p-recA', 'p-recB', 'p-solid', 'p-kiln', 'p-pack', 'p-qc', 'p-ctrl'],
    production: ['q-prep', 'q-sx', 'q-clm', 'q-grp', 'q-bay', 'q-ed', 'q-rdx', 'q-recA', 'q-recB', 'q-solid', 'q-dryer', 'q-kiln', 'q-pack', 'q-qc', 'q-tanks', 'q-util', 'q-scrub', 'q-ctrl']
  };
  var EV = 'ILLUSTRATIVE MODEL · SIMULATED';
  Object.keys(units).forEach(function (k) { var u = units[k]; u.evidence = EV; u.phase = u.stage ? ZONE_PHASE[u.stage] : null; });

  return {
    label: 'CONCEPT · SIMULATED · ILLUSTRATIVE',
    cta: CTA,
    hero: {
      title: 'From mixed rare-earth feed to separated heavy rare earths',
      claim: 'Loop Autonomous Extraction (LAE) is an OpenSens Darklab concept for an autonomous line that separates individual heavy rare earths. It is shown in three illustrative scenes: Lab, Pilot and Production.'
    },
    phases: phases, zonePhase: ZONE_PHASE, units: units, tour: tour
  };
})();
