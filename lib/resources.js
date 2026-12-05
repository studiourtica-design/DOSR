// Master data tables managed from /panel/data/[slug]. Table names are fixed here,
// never taken from user input.
export const RES = {
  divisions: { title: 'Divisions', group: 'Org structure', table: 'divisions', upper: true, desc: 'Top-level org units (AD, BR, MP, FO, CS, EN, DA, ER).' },
  subdivisions: { title: 'Subdivisions', group: 'Org structure', table: 'subdivisions', parent: true, desc: 'Units inside each division.' },
  ranks: { title: 'Ranks', group: 'Org structure', table: 'ranks', upper: true, desc: 'Rank codes used in ID codes.' },
  'clearance-levels': { title: 'Clearance levels', group: 'Org structure', table: 'clearance_levels', upper: true, desc: 'Access tiers.' },
  'recruitment-tracks': { title: 'Recruitment tracks', group: 'Operations', table: 'recruitment_tracks', upper: true, desc: 'How new personnel join.' },
  phases: { title: 'Phases', group: 'Operations', table: 'phases', upper: true, desc: 'Roleplay rollout phases.' },
  'facility-zones': { title: 'Facility zones', group: 'Operations', table: 'facility_zones', upper: true, desc: 'Functional zones of the facility.' },
  roles: { title: 'Roles', group: 'Access control', table: 'roles', upper: true, desc: 'What a person can do in the panel.' },
  permissions: { title: 'Permissions', group: 'Access control', table: 'permissions', desc: 'Actions that roles can be granted.' },
};

export const permsFor = (r) =>
  r.group === 'Access control'
    ? { view: 'personnel.manage', edit: 'personnel.manage' }
    : { view: 'resources.view', edit: 'resources.edit' };
