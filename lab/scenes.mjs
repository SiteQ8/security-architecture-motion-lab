// What the lab plays and draws. Everything stands on a sheet 960 wide and 440 high, and a node is placed by its middle.
//
// A step sends something from one node to another. `kind` is what travels: a request, data, a control or a threat.
// `stop` ends the trip part of the way, where something refuses it: at the edge of the zone it wanted to enter. A step without `to` is a check inside one node.
// `state` is what becomes of the nodes after the step: `lost` or `safe`, and then the words the node shows.

export const SCENES = [
  {
    id: 'flat-network', topic: 'Zero trust', name: 'A flat network',
    nodes: [
      { id: 'attacker', x: 110, y: 220, icon: 'attacker', label: 'Attacker' },
      { id: 'web', x: 390, y: 220, icon: 'server', label: 'Web application' },
      { id: 'db', x: 740, y: 120, icon: 'data', label: 'Database' },
      { id: 'api', x: 740, y: 320, icon: 'server', label: 'Internal API' },
    ],
    zones: [{ x: 262, y: 30, w: 668, h: 380, label: 'Company network, trusted as a whole' }],
    links: [['attacker', 'web'], ['web', 'db'], ['web', 'api']],
    steps: [
      { from: 'attacker', to: 'web', kind: 'threat', tag: 'Exploit', text: 'An attacker breaks into the web application.', state: { web: 'lost Taken over' } },
      { from: 'web', to: 'db', kind: 'threat', tag: 'Moves on', text: 'Nothing stands between it and the database, so the attacker takes that as well.', state: { db: 'lost Taken over' } },
      { from: 'web', to: 'api', kind: 'threat', tag: 'Moves on', text: 'The internal API trusts whatever comes from inside. One weak application has cost the whole network.', state: { api: 'lost Taken over' } },
    ],
    why: 'For years a request was trusted because of where it came from. Inside the network meant safe, so whoever got in once could go anywhere.',
    points: [['What to look for', 'A rule that allows the whole internal range, and services that ask no questions of a caller from inside.'], ['What changes it', 'Small segments, and a check on every request that enters one. The next scene is the same network, rebuilt that way.']],
  },
  {
    id: 'zero-trust', topic: 'Zero trust', name: 'The same network, rebuilt',
    nodes: [
      { id: 'attacker', x: 110, y: 220, icon: 'attacker', label: 'Attacker' },
      { id: 'web', x: 390, y: 220, icon: 'server', label: 'Web application' },
      { id: 'db', x: 790, y: 120, icon: 'data', label: 'Database' },
      { id: 'api', x: 790, y: 320, icon: 'server', label: 'Internal API' },
    ],
    zones: [{ x: 276, y: 130, w: 228, h: 180, label: 'Web segment' }, { x: 680, y: 30, w: 220, h: 172, label: 'Data segment' }, { x: 680, y: 238, w: 220, h: 172, label: 'Internal segment' }],
    links: [['attacker', 'web'], ['web', 'db'], ['web', 'api']],
    steps: [
      { from: 'attacker', to: 'web', kind: 'threat', tag: 'Exploit', text: 'The same attacker breaks into the same application.', state: { web: 'lost Taken over' } },
      { from: 'web', to: 'db', kind: 'threat', tag: 'Moves on', stop: .835, text: 'The data segment asks who is calling and what it may read. This was never allowed, so the request is refused.', state: { db: 'safe Not reached' } },
      { from: 'web', to: 'api', kind: 'threat', tag: 'Moves on', stop: .84, text: 'The internal segment asks the same question. The break-in stays where it happened.', state: { api: 'safe Not reached' } },
    ],
    why: 'Zero trust gives no credit for being inside. Every request is checked for who sends it, from which device and for what.',
    points: [['Small segments', 'If one falls, the damage stops at its edge. The policy names each path that is allowed, and nothing else passes.'], ['A check every time', 'Identity, the state of the device and what is unusual about the request are weighed on each connection, not once in the morning.']],
  },
  {
    id: 'sign-in', topic: 'Identity', name: 'Signing in with a passkey',
    nodes: [
      { id: 'user', x: 130, y: 300, icon: 'person', label: 'Employee' },
      { id: 'idp', x: 480, y: 100, icon: 'shield', label: 'Identity provider' },
      { id: 'app', x: 830, y: 300, icon: 'server', label: 'Application' },
    ],
    links: [['user', 'idp'], ['user', 'app']],
    steps: [
      { from: 'user', to: 'idp', kind: 'request', tag: 'Sign in', text: 'The employee signs in at the identity provider. The application never sees a password.' },
      { from: 'idp', to: 'user', kind: 'control', tag: 'Second factor?', text: 'The provider asks for a second factor.' },
      { from: 'user', to: 'idp', kind: 'request', tag: 'Passkey', text: 'A passkey answers. It only works with the real address, so a fake page gets nothing.' },
      { from: 'idp', to: 'user', kind: 'control', tag: 'Token', text: 'The provider hands back a token that lives for a short time.', state: { idp: 'safe Identity proved' } },
      { from: 'user', to: 'app', kind: 'request', tag: 'Token', text: 'The application checks the token and lets the employee in.', state: { app: 'safe Token accepted' } },
    ],
    why: 'Who is asking matters more than where they are. One place that proves it well is better than twenty that each keep a password.',
    points: [['How it is attacked', 'Prompts sent again and again until someone says yes, or a page in the middle that passes the code along. A passkey resists both.'], ['Machines have identities too', 'A service that calls a service needs its own short-lived credential, not a password shared by ten of them.']],
  },
  {
    id: 'privileged-access', topic: 'Identity', name: 'An administrator, for one hour',
    nodes: [
      { id: 'admin', x: 130, y: 220, icon: 'person', label: 'Administrator' },
      { id: 'vault', x: 480, y: 220, icon: 'key', label: 'Access vault' },
      { id: 'prod', x: 820, y: 220, icon: 'data', label: 'Production database' },
    ],
    zones: [{ x: 370, y: 90, w: 220, h: 260, label: 'Management network' }],
    links: [['admin', 'vault'], ['vault', 'prod']],
    steps: [
      { from: 'admin', to: 'vault', kind: 'request', tag: 'Access, please', text: 'The administrator asks for access and says what it is for.' },
      { from: 'vault', kind: 'control', tag: 'Policy', text: 'The vault checks the policy, the ticket and who approved it.' },
      { from: 'vault', to: 'prod', kind: 'data', tag: 'Session', text: 'A session opens with a password the administrator never sees, and it is recorded.', state: { prod: 'safe Being recorded' } },
      { from: 'vault', to: 'prod', kind: 'control', tag: 'Closed', text: 'When the hour is over the access is over. Nothing is left to steal tomorrow.', state: { prod: 'safe Closed again' } },
    ],
    why: 'The accounts that can do everything are the ones an attacker wants. The fewer that stand open, the less there is to take.',
    points: [['Least privilege', 'Only the rights the task needs, and only while it lasts.'], ['For emergencies', 'Keep one sealed account for the day the vault itself is down, with an alert when it is used.']],
  },
  {
    id: 'edge', topic: 'Network', name: 'Stopped at the edge',
    nodes: [
      { id: 'user', x: 120, y: 110, icon: 'person', label: 'Customer' },
      { id: 'bots', x: 120, y: 330, icon: 'attacker', label: 'Botnet' },
      { id: 'waf', x: 450, y: 220, icon: 'shield', label: 'CDN and WAF' },
      { id: 'origin', x: 830, y: 220, icon: 'server', label: 'Origin server' },
    ],
    zones: [{ x: 336, y: 80, w: 228, h: 280, label: 'Edge network' }],
    links: [['user', 'waf'], ['bots', 'waf'], ['waf', 'origin']],
    steps: [
      { from: 'user', to: 'waf', kind: 'request', tag: 'GET /', text: 'A customer asks for a page.' },
      { from: 'bots', to: 'waf', kind: 'threat', tag: 'SQL injection', stop: .843, text: 'A bot sends an injection to the same address. The edge drops it far from the origin.', state: { waf: 'safe Drops it' } },
      { from: 'waf', to: 'origin', kind: 'request', tag: 'Clean request', text: 'Only the clean request goes on.', state: { origin: 'safe Never saw it' } },
    ],
    why: 'The cheapest place to stop bad traffic is the furthest from what it wants. The origin should not even see it.',
    points: [['Hide the origin', 'If the origin answers anyone who knows its address, the edge can be walked around. Let it accept the edge and nobody else.'], ['A filter is not a cure', 'A firewall for web requests buys time. The flaw behind it still needs fixing.']],
  },
  {
    id: 'service-mesh', topic: 'Network', name: 'Two services in a cluster',
    nodes: [
      { id: 'a', x: 200, y: 130, icon: 'server', label: 'Service A' },
      { id: 'pa', x: 330, y: 310, icon: 'shield', label: 'Proxy A' },
      { id: 'pb', x: 630, y: 310, icon: 'shield', label: 'Proxy B' },
      { id: 'b', x: 760, y: 130, icon: 'server', label: 'Service B' },
    ],
    zones: [{ x: 60, y: 40, w: 370, h: 340, label: 'Pod A' }, { x: 530, y: 40, w: 370, h: 340, label: 'Pod B' }],
    links: [['a', 'pa'], ['pa', 'pb'], ['pb', 'b']],
    steps: [
      { from: 'a', to: 'pa', kind: 'data', tag: 'Plain', text: 'Service A speaks plainly to the proxy beside it, inside its own pod.' },
      { from: 'pa', to: 'pb', kind: 'request', tag: 'mTLS', text: 'The two proxies show each other a certificate, then talk over an encrypted connection.', state: { pa: 'safe Verified', pb: 'safe Verified' } },
      { from: 'pb', to: 'b', kind: 'data', tag: 'Plain', text: 'Proxy B checks that A may call B, and only then passes the request on.', state: { b: 'safe Allowed' } },
    ],
    why: 'Traffic inside a cluster crosses the same machines as everything else. A mesh gives each service an identity and encrypts the path without touching its code.',
    points: [['Encryption is half of it', 'mTLS proves who is calling. A policy still has to say what that caller may do.'], ['Watch the exceptions', 'A mesh in permissive mode accepts plain traffic as well. Plan the day it stops.']],
  },
  {
    id: 'sql-injection', topic: 'Applications', name: 'A form that writes the query',
    nodes: [
      { id: 'attacker', x: 130, y: 170, icon: 'attacker', label: 'Attacker' },
      { id: 'api', x: 480, y: 170, icon: 'server', label: 'API' },
      { id: 'db', x: 830, y: 170, icon: 'data', label: 'Database' },
    ],
    links: [['attacker', 'api'], ['api', 'db']],
    steps: [
      { from: 'attacker', to: 'api', kind: 'threat', tag: "' OR 1=1 --", text: 'The attacker types a piece of a query into a form.', state: { api: 'lost Fooled' } },
      { from: 'api', to: 'db', kind: 'threat', tag: 'SELECT all', text: 'The API pastes it into its own query, and the database runs the two as one.', state: { db: 'lost Exposed' } },
      { from: 'db', to: 'attacker', kind: 'threat', tag: 'Every record', via: [480, 300], text: 'Every record comes back.' },
    ],
    why: 'The database cannot tell what a person typed from what the programmer wrote, once the two are one string.',
    points: [['The fix', 'Parameterized queries. What people type travels beside the query and never becomes part of it.'], ['The same mistake elsewhere', 'What is shown on a page needs the same care: encode it for where it lands, or a comment turns into a script.']],
  },
  {
    id: 'object-access', topic: 'Applications', name: 'A changed number',
    nodes: [
      { id: 'user', x: 130, y: 220, icon: 'person', label: 'User 5' },
      { id: 'api', x: 480, y: 220, icon: 'server', label: 'API' },
      { id: 'data', x: 830, y: 220, icon: 'data', label: 'Records' },
    ],
    links: [['user', 'api'], ['api', 'data']],
    steps: [
      { from: 'user', to: 'api', kind: 'request', tag: '/users/5', text: 'User 5 asks for their own record.' },
      { from: 'data', to: 'user', kind: 'data', tag: 'Record 5', via: [480, 100], text: 'They get it, as they should.' },
      { from: 'user', to: 'api', kind: 'threat', tag: '/users/99', text: 'Then they change the number in the address.', state: { api: 'lost Does not ask' } },
      { from: 'data', to: 'user', kind: 'threat', tag: 'Record 99', via: [480, 340], text: 'The API checked that they are signed in, and not that the record is theirs. They read the data of someone else.', state: { data: 'lost Exposed' } },
    ],
    why: 'This is broken object level authorization, the first item in the OWASP list for APIs. No tool is needed to exploit it, only curiosity.',
    points: [['The fix', 'On every request, ask whether this caller owns this object. Checking the sign-in alone is not enough.'], ['How to find it', 'Two test users and one address. If the second can open the first one’s record, so can everyone.']],
  },
  {
    id: 'envelope', topic: 'Data', name: 'A key inside an envelope',
    nodes: [
      { id: 'app', x: 160, y: 300, icon: 'server', label: 'Application' },
      { id: 'kms', x: 480, y: 100, icon: 'key', label: 'Key service' },
      { id: 'store', x: 800, y: 300, icon: 'data', label: 'Storage' },
    ],
    links: [['app', 'kms'], ['app', 'store']],
    steps: [
      { from: 'app', to: 'kms', kind: 'request', tag: 'A key, please', text: 'The application asks the key service for a key to encrypt one record.' },
      { from: 'kms', to: 'app', kind: 'control', tag: 'Key, twice', text: 'It gets the key twice: plain, and encrypted by a master key that never leaves the service.', state: { kms: 'safe Keeps the master' } },
      { from: 'app', kind: 'control', tag: 'Encrypt, forget', text: 'It encrypts the record with the plain key, then forgets that key.' },
      { from: 'app', to: 'store', kind: 'data', tag: 'Record and key', text: 'The encrypted record and the encrypted key are stored side by side. Whoever steals the storage can open neither.', state: { store: 'safe Encrypted' } },
    ],
    why: 'Encryption moves the problem from the data to the key. An envelope keeps the key that matters in one guarded place.',
    points: [['Classify first', 'Public, internal, confidential, restricted. The class of the data decides the control, so it comes before any key.'], ['Secrets are data too', 'Passwords and tokens belong in a vault, given out for a short time, never in the code.']],
  },
  {
    id: 'container', topic: 'Cloud', name: 'A container is taken over',
    nodes: [
      { id: 'web', x: 220, y: 290, icon: 'server', label: 'Web pod', state: 'lost Taken over' },
      { id: 'kube', x: 480, y: 92, icon: 'shield', label: 'Cluster API' },
      { id: 'api', x: 760, y: 220, icon: 'server', label: 'API pod' },
      { id: 'db', x: 760, y: 340, icon: 'data', label: 'Database pod' },
    ],
    zones: [{ x: 20, y: 20, w: 920, h: 400, label: 'Kubernetes cluster' }, { x: 80, y: 180, w: 280, h: 210, label: 'Namespace: frontend' }, { x: 620, y: 140, w: 280, h: 260, label: 'Namespace: backend' }],
    links: [['web', 'kube'], ['web', 'api'], ['web', 'db']],
    steps: [
      { from: 'web', to: 'kube', kind: 'threat', tag: 'Pod token', stop: .923, text: 'An attacker who holds the web pod uses its token to ask the cluster for more. Its role allows nothing, so the answer is no.', state: { kube: 'safe Said no' } },
      { from: 'web', to: 'db', kind: 'threat', tag: 'Straight to the data', stop: .825, text: 'They try the database directly. A network policy lets the API pod in and nobody else.', state: { db: 'safe Not reached' } },
      { from: 'web', to: 'api', kind: 'data', tag: 'Allowed', text: 'The one path the web pod needs still works.', state: { api: 'safe Allowed' } },
    ],
    why: 'In the cloud the provider secures the platform and you secure what you put on it. Roles, network rules and what runs in a container are yours.',
    points: [['Deny between namespaces', 'A new cluster lets every pod talk to every other. The first policy to write is the one that says no.'], ['Take the token away', 'A pod that never calls the cluster does not need a token mounted in it.']],
  },
  {
    id: 'pipeline', topic: 'Supply chain', name: 'From a commit to production',
    nodes: [
      { id: 'dev', x: 100, y: 300, icon: 'person', label: 'Developer' },
      { id: 'repo', x: 290, y: 300, icon: 'code', label: 'Repository' },
      { id: 'build', x: 480, y: 300, icon: 'server', label: 'Build' },
      { id: 'scan', x: 390, y: 110, icon: 'eye', label: 'Scanner' },
      { id: 'sign', x: 580, y: 110, icon: 'key', label: 'Signer' },
      { id: 'reg', x: 670, y: 300, icon: 'data', label: 'Registry' },
      { id: 'prod', x: 860, y: 300, icon: 'server', label: 'Production' },
    ],
    links: [['dev', 'repo'], ['repo', 'build'], ['build', 'scan'], ['build', 'sign'], ['build', 'reg'], ['reg', 'prod']],
    steps: [
      { from: 'dev', to: 'repo', kind: 'data', tag: 'Commit', text: 'A developer pushes a change, and someone else reviews it.' },
      { from: 'repo', to: 'build', kind: 'data', tag: 'Start', text: 'The repository starts a build on a clean machine.' },
      { from: 'build', to: 'scan', kind: 'request', tag: 'Code', text: 'The scanner reads the code and the libraries it brings with it.' },
      { from: 'scan', to: 'build', kind: 'control', tag: 'Clear', text: 'Nothing serious was found, so the build goes on.' },
      { from: 'build', to: 'sign', kind: 'request', tag: 'Image', text: 'The finished image is signed, with a list of everything inside it.' },
      { from: 'build', to: 'reg', kind: 'data', tag: 'Signed image', text: 'The signed image is stored.', state: { reg: 'safe Signed' } },
      { from: 'reg', to: 'prod', kind: 'control', tag: 'Signature checked', text: 'Production checks the signature before it runs anything. An image that skipped the line does not start.', state: { prod: 'safe Checked' } },
    ],
    why: 'An attacker who gets into the build does not need to get into production. The build delivers their code for them, with everyone’s trust.',
    points: [['The pipeline is production', 'Its machines, its secrets and who can change it deserve the care the live system gets.'], ['Know what is inside', 'A bill of materials turns the question of the next bad library from a week of searching into a query.']],
  },
];

export const BLUEPRINTS = [
  {
    id: 'enterprise', name: 'Enterprise core', text: 'Staff, remote users and partners come in through one identity edge. Applications talk through a mesh and a gateway, and the data stands apart with its backups and its keys.',
    zones: [{ x: 20, y: 20, w: 240, h: 400, label: 'Users' }, { x: 290, y: 20, w: 390, h: 400, label: 'Applications' }, { x: 710, y: 20, w: 230, h: 400, label: 'Data' }],
    nodes: [
      { id: 'identity', x: 150, y: 110, icon: 'key', label: 'Identity edge', note: 'OIDC, second factor' }, { id: 'campus', x: 150, y: 230, icon: 'net', label: 'Office network', note: '802.1X' }, { id: 'remote', x: 150, y: 350, icon: 'globe', label: 'Remote access', note: 'Through a gateway' },
      { id: 'mesh', x: 386, y: 110, icon: 'net', label: 'Service mesh', note: 'mTLS and policy' }, { id: 'api', x: 584, y: 110, icon: 'server', label: 'API gateway', note: 'Checks each call' }, { id: 'events', x: 386, y: 330, icon: 'net', label: 'Event bus', note: 'Messages' }, { id: 'telemetry', x: 584, y: 330, icon: 'eye', label: 'Telemetry', note: 'SIEM' },
      { id: 'database', x: 825, y: 110, icon: 'data', label: 'Main data', note: 'Encrypted' }, { id: 'backup', x: 825, y: 230, icon: 'data', label: 'Backups', note: 'Cannot be changed' }, { id: 'kms', x: 825, y: 350, icon: 'key', label: 'Keys', note: 'In hardware' },
    ],
    links: [['campus', 'identity'], ['remote', 'identity', 'line', [34, 230]], ['identity', 'mesh'], ['mesh', 'api'], ['api', 'database'], ['mesh', 'events'], ['api', 'telemetry', 'control'], ['database', 'backup', 'control'], ['kms', 'backup', 'control']],
  },
  {
    id: 'dmz', name: 'DMZ and perimeter', text: 'Traffic from the internet is scrubbed, filtered and passed through a reverse proxy before it meets an application. Nothing outside reaches the data store directly.',
    zones: [{ x: 20, y: 20, w: 205, h: 400, label: 'Public edge' }, { x: 245, y: 20, w: 225, h: 400, label: 'DMZ' }, { x: 490, y: 20, w: 215, h: 400, label: 'Applications' }, { x: 725, y: 20, w: 215, h: 400, label: 'Data' }],
    nodes: [
      { id: 'internet', x: 122, y: 110, icon: 'globe', label: 'Internet', note: 'Not trusted' }, { id: 'ddos', x: 122, y: 230, icon: 'shield', label: 'Scrubbing', note: 'Against floods' },
      { id: 'waf', x: 357, y: 230, icon: 'shield', label: 'WAF', note: 'Web rules' }, { id: 'proxy', x: 357, y: 110, icon: 'net', label: 'Reverse proxy', note: 'mTLS inward' }, { id: 'mail', x: 357, y: 350, icon: 'server', label: 'Mail relay', note: 'Isolated' },
      { id: 'api', x: 597, y: 110, icon: 'server', label: 'Private API', note: 'Asks for rights' }, { id: 'bastion', x: 597, y: 230, icon: 'key', label: 'Bastion', note: 'For administrators' },
      { id: 'db', x: 832, y: 110, icon: 'data', label: 'Data store', note: 'Denies by default' }, { id: 'siem', x: 832, y: 350, icon: 'eye', label: 'Telemetry', note: 'From the edge' },
    ],
    links: [['internet', 'ddos', 'threat'], ['ddos', 'waf'], ['waf', 'proxy'], ['proxy', 'api'], ['api', 'db'], ['waf', 'siem', 'control', [480, 350]], ['bastion', 'db', 'control']],
  },
  {
    id: 'purdue', name: 'Industrial levels', text: 'A plant in the levels of the Purdue model, from the business on the left to the process on the right. Data leaves through a one-way link, and nothing in the office talks to a controller.',
    zones: [{ x: 20, y: 20, w: 200, h: 400, label: 'Levels 4 and 5' }, { x: 240, y: 20, w: 200, h: 400, label: 'Industrial DMZ' }, { x: 460, y: 20, w: 230, h: 400, label: 'Levels 2 and 3' }, { x: 710, y: 20, w: 230, h: 400, label: 'Levels 0 and 1' }],
    nodes: [
      { id: 'it', x: 120, y: 110, icon: 'server', label: 'Business', note: 'ERP and mail' }, { id: 'replica', x: 120, y: 310, icon: 'data', label: 'Copy of data', note: 'For reports' },
      { id: 'otdmz', x: 340, y: 210, icon: 'net', label: 'One-way link', note: 'Outward only' },
      { id: 'historian', x: 575, y: 110, icon: 'data', label: 'Historian', note: 'Readings' }, { id: 'scada', x: 575, y: 310, icon: 'eye', label: 'SCADA', note: 'Supervises' },
      { id: 'plc', x: 825, y: 310, icon: 'server', label: 'Controllers', note: 'Allowed commands' }, { id: 'safety', x: 825, y: 110, icon: 'shield', label: 'Safety system', note: 'On its own wires' },
    ],
    links: [['scada', 'plc'], ['plc', 'scada'], ['scada', 'historian'], ['historian', 'otdmz'], ['otdmz', 'replica'], ['replica', 'it']],
  },
  {
    id: 'hybrid', name: 'Hybrid cloud', text: 'A private data centre and a cloud run as one. The two share a directory and meet at one transit hub, the keys stay in one place, and every side sends its logs to the same SIEM.',
    zones: [{ x: 20, y: 20, w: 240, h: 400, label: 'Private data centre' }, { x: 285, y: 20, w: 400, h: 400, label: 'Cloud' }, { x: 710, y: 20, w: 230, h: 400, label: 'Edge and SaaS' }],
    nodes: [
      { id: 'directory', x: 140, y: 110, icon: 'person', label: 'Directory', note: 'Federated' }, { id: 'private', x: 140, y: 310, icon: 'server', label: 'Core systems', note: 'Kept inside' },
      { id: 'transit', x: 384, y: 310, icon: 'net', label: 'Transit hub', note: 'One way in' }, { id: 'workloads', x: 586, y: 310, icon: 'server', label: 'Workloads', note: 'A role for each' }, { id: 'kms', x: 586, y: 110, icon: 'key', label: 'Cloud keys', note: 'Held by you' }, { id: 'siem', x: 384, y: 110, icon: 'eye', label: 'Central SIEM', note: 'All sides' },
      { id: 'cdn', x: 825, y: 310, icon: 'globe', label: 'CDN and WAF', note: 'Public side' }, { id: 'saas', x: 825, y: 110, icon: 'server', label: 'SaaS', note: 'Single sign-on' },
    ],
    links: [['private', 'transit'], ['transit', 'workloads'], ['cdn', 'workloads'], ['kms', 'workloads', 'control'], ['directory', 'siem', 'control'], ['transit', 'siem', 'control'], ['saas', 'siem', 'control', [605, 60]]],
  },
  {
    id: 'segments', name: 'Zero trust segments', text: 'Every request passes a decision, wherever it comes from. One part decides, another enforces, and the most valuable data has a decision of its own.',
    zones: [{ x: 20, y: 20, w: 205, h: 400, label: 'Who asks' }, { x: 245, y: 20, w: 225, h: 400, label: 'Policy' }, { x: 490, y: 20, w: 215, h: 400, label: 'Services' }, { x: 725, y: 20, w: 215, h: 400, label: 'Most valuable' }],
    nodes: [
      { id: 'user', x: 122, y: 110, icon: 'person', label: 'Person', note: 'Proves identity' }, { id: 'device', x: 122, y: 310, icon: 'server', label: 'Device', note: 'Proves its state' },
      { id: 'pdp', x: 357, y: 110, icon: 'eye', label: 'Decision', note: 'Weighs the risk' }, { id: 'pep', x: 357, y: 310, icon: 'shield', label: 'Enforcement', note: 'Allows or denies' },
      { id: 'app', x: 597, y: 310, icon: 'server', label: 'Service', note: 'Short session' }, { id: 'mesh', x: 597, y: 110, icon: 'net', label: 'Mesh', note: 'mTLS' },
      { id: 'data', x: 832, y: 110, icon: 'data', label: 'Sensitive data', note: 'Its own decision' }, { id: 'secrets', x: 832, y: 310, icon: 'key', label: 'Secrets', note: 'For a short time' },
    ],
    links: [['user', 'pdp'], ['device', 'pep'], ['pdp', 'pep', 'control'], ['pep', 'app'], ['app', 'mesh'], ['mesh', 'data'], ['app', 'secrets', 'control']],
  },
];

export const QUESTIONS = [
  ['Trust boundaries', 'Where does the level of trust change, and what enforces the crossing?', 'Draw every way in, every way out and every hop inside before looking at a control.'],
  ['Identity', 'Which person, workload or device is making this request?', 'Prefer an identity that lives for a short time over a network address or a shared secret.'],
  ['Network', 'What traffic is possible, what is allowed, and what can you see?', 'A route is not a permission. Read the routing, the policy and the point that enforces it one at a time.'],
  ['Workload', 'Can this run with fewer rights and less reach?', 'Where it was built, how it runs and whom it may call are links of one chain.'],
  ['Data', 'What is the life of this data, and where is it last exposed?', 'Classify before you encrypt, and make access, retention and deletion things you can test.'],
  ['Telemetry', 'Could a reviewer rebuild what happened from the records?', 'Keep the decision and its reasons, not only the volume of events, and guard the place they are kept.'],
  ['Resilience', 'Which protections survive a failure, a break-in or a mistake?', 'If availability and integrity matter, recovery is a security control.'],
  ['Governance', 'Who accepts the risk that remains, and when is it looked at again?', 'Tie each decision to an owner, to its evidence and to what would reopen it.'],
];

export const CONTROLS = [
  { name: 'Trust boundaries', claim: 'Every request that crosses a boundary is identified and judged, and refused when there is no decision.', pattern: 'Make the decision in one place where you can, and enforce it at the way in, at each service and before the sensitive data. When the decision cannot be reached, sensitive actions stop.', evidence: ['A drawing of the boundaries and flows, with owners', 'A list of the points that decide and the points that enforce', 'Tests of what should be refused, and their history'], failure: 'A subnet, an account or a namespace is called trusted, and nobody can show what makes it so.' },
  { name: 'Identity and access', claim: 'Every sensitive action leads back to a person, a device and a workload that were verified.', pattern: 'Passkeys for administrators, federation for workloads, credentials that expire, and rights limited to the task. The emergency account is kept apart from daily work.', evidence: ['An export of the last review of roles and rights', 'The settings of the second factor and of federation', 'Records of privileged sessions'], failure: 'A shared service account or a token that never expires ties two systems together because it was easy.' },
  { name: 'Network', claim: 'Only the paths that are needed exist, and each can be seen where it is enforced.', pattern: 'Name what is allowed, control what leaves as well as what enters, and keep management on a path of its own. For each flow write the protocol, the direction, the identity and the reason.', evidence: ['The routes and firewall rules as they are now', 'Flow logs, how long they are kept and what raises an alert', 'A register of approved paths'], failure: 'A wide internal rule was added to fix an outage, and became the architecture.' },
  { name: 'Workloads', claim: 'Only approved workloads run, with the fewest rights and libraries they need.', pattern: 'Signed builds, scanned libraries, images referred to by digest, a policy at the moment of deployment, and isolation between workloads. Few people can change production by hand.', evidence: ['Where each build came from, with its attestation', 'The policy at deployment', 'A report of settings and patch levels'], failure: 'The pipeline reports a clean build, and the deployment picks an image by a tag that anyone can move.' },
  { name: 'Data', claim: 'Sensitive data is classified, kept to a minimum, protected wherever it goes and deleted when its reason ends.', pattern: 'Collect less, keep customers apart, encrypt with keys held by someone else, control exports, and test deletion as well as restore.', evidence: ['An inventory of the data and its classes', 'Who holds each key and when it was last changed', 'Results of deletion and restore tests'], failure: 'The database is encrypted, while copies, exports, logs and backups carry the same data without it.' },
  { name: 'Telemetry and response', claim: 'Decisions that matter for security leave records that cannot be quietly changed and that agree on the time.', pattern: 'Record who, what, on which object, the decision and where it came from. Send the important ones to a store with its own access and its own retention.', evidence: ['What the detections cover, and what they do not', 'A sample event with every field explained', 'The runbook from an alert to a person'], failure: 'The logs say that something happened and leave out what would tell normal from hostile.' },
  { name: 'Resilience', claim: 'The design can contain an incident and return to a state you can vouch for, without the weakness that let it in.', pattern: 'Keep the credentials of recovery and the backups apart, hold copies nobody can change, set targets for time and data, and rehearse with integrity checks.', evidence: ['The recovery plan and the record of its last exercise', 'Who can change or delete the backups', 'Measured recovery times'], failure: 'The plan brings the service back and cannot show that what came back is clean.' },
];

export const STRIDE = [
  ['Spoofing', 'How does the design prove who each person, workload and device is at every sensitive boundary?', 'Look at how strong the proof is, for whom it was issued and how old it may be.'],
  ['Tampering', 'What keeps code, settings, data and logs from being changed without permission?', 'Look for approvals, signatures and a record kept somewhere else.'],
  ['Repudiation', 'Can you show who took a security decision, and why?', 'Ask for records that last, agree on the time and are hard to reach.'],
  ['Information disclosure', 'Where can sensitive data leave through answers, logs, exports, copies or support?', 'Follow it from where it is collected to where it is deleted.'],
  ['Denial of service', 'Which dependency can run out, or hold up a security decision?', 'Look at limits, at what still works when something is down, and at the recovery targets.'],
  ['Elevation of privilege', 'What keeps an ordinary account from reaching an administrator’s role or the control plane?', 'Test the checks of rights, the paths of administrators and the emergency account.'],
];
