(function () {
  const A = {};
  A.RAR = ['c', 'u', 'r', 'e', 'l', 'm'];
  A.RCOL = { c: '#9aa3b8', u: '#2ef2a6', r: '#3ab8ff', e: '#b48cff', l: '#ffcb52', m: '#ff6fcf' };
  A.DUP = { c: 2, u: 7, r: 25, e: 90, l: 300, m: 1000 };
  A.CRAFT = { c: 20, u: 60, r: 200, e: 700, l: 2500, m: 8000 };
  A.CAPS = [
    { id: 'comet', price: 200000, odds: { c: 85, u: 13.5, r: 1.4, e: 0.09, l: 0.009, m: 0.001 }, col: ['#3ad8ff', '#5b6bff'] },
    { id: 'star', price: 1500000, odds: { c: 15, u: 40, r: 30, e: 12, l: 2.5, m: 0.5 }, col: ['#ffcb52', '#ff8a3d'] },
    { id: 'nova', price: 10000000, odds: { c: 0, u: 0, r: 10, e: 45, l: 33, m: 12 }, col: ['#ff6fcf', '#8c6bff'] }
  ];
  const RAW = {
    planet: [
      'mercury|r|Mercury|Mercure|4879|#b9b2a8 #6f6a63 plain',
      'venus|e|Venus|Vénus|12104|#f3d9a4 #c99a4e bands',
      'earth|l|Earth|Terre|12742|#3a8dff #1b4fa8 earth',
      'mars|e|Mars|Mars|6779|#e2733f #8f3218 plain',
      'jupiter|l|Jupiter|Jupiter|139820|#e9cfa8 #a8714a bands',
      'saturn|l|Saturn|Saturne|116460|#f2dfae #b8995a ring',
      'uranus|e|Uranus|Uranus|50724|#b8f1f2 #5cc3cc thin',
      'neptune|e|Neptune|Neptune|49244|#5b8cff #2440b8 plain'
    ],
    dwarf: [
      'ceres|r|Ceres|Cérès|1801|#a8a49c', 'pluto|e|Pluto|Pluton|1930|#e8cfb0', 'eris|u|Eris|Éris|2005|#e9e6e2',
      'haumea|u|Haumea|Haumea|2004|#dcdcd6', 'makemake|u|Makemake|Makémaké|2005|#d99a6c', 'sedna|u|Sedna|Sedna|2003|#c4553a',
      'gonggong|c|Gonggong|Gonggong|2007|#b86b55', 'quaoar|c|Quaoar|Quaoar|2002|#a87a64', 'orcus|c|Orcus|Orcus|2004|#9aa0a8'
    ],
    moon: [
      'moon|m|Moon|Lune|earth|#d9d6cf',
      'phobos|r|Phobos|Phobos|mars|#8d7d6c', 'deimos|u|Deimos|Deimos|mars|#a8998a',
      'io|e|Io|Io|jupiter|#f2dc5a', 'europa|e|Europa|Europe|jupiter|#e9dcc6', 'ganymede|e|Ganymede|Ganymède|jupiter|#a89a8a', 'callisto|r|Callisto|Callisto|jupiter|#6f6559',
      'amalthea|u|Amalthea|Amalthée|jupiter|#b4553a', 'himalia|c|Himalia|Himalia|jupiter|#8a8580', 'thebe|c|Thebe|Thébé|jupiter|#9a6a55', 'metis|c|Metis|Métis|jupiter|#8a7a6a',
      'adrastea|c|Adrastea|Adrastée|jupiter|#9a8a7a', 'elara|c|Elara|Élara|jupiter|#8a8a8a', 'carme|c|Carme|Carmé|jupiter|#7a7a80', 'pasiphae|c|Pasiphae|Pasiphaé|jupiter|#85807a',
      'sinope|c|Sinope|Sinopé|jupiter|#8a7f78', 'leda|c|Leda|Léda|jupiter|#909090', 'ananke|c|Ananke|Ananké|jupiter|#858585',
      'titan|l|Titan|Titan|saturn|#e3a84a', 'enceladus|e|Enceladus|Encelade|saturn|#f4f8ff', 'mimas|r|Mimas|Mimas|saturn|#c8c8c8', 'tethys|u|Tethys|Téthys|saturn|#e4e4e0',
      'dione|u|Dione|Dioné|saturn|#d8d8d4', 'rhea|u|Rhea|Rhéa|saturn|#cfcfca', 'iapetus|r|Iapetus|Japet|saturn|#6f5a45', 'hyperion|u|Hyperion|Hypérion|saturn|#b0a08a',
      'phoebe|u|Phoebe|Phœbé|saturn|#5a5550', 'janus|c|Janus|Janus|saturn|#c0bcb5', 'epimetheus|c|Epimetheus|Épiméthée|saturn|#c4c0b8', 'pan|c|Pan|Pan|saturn|#d0c8b8',
      'atlas|c|Atlas|Atlas|saturn|#d4ccbc', 'prometheus|c|Prometheus|Prométhée|saturn|#c8c0b0', 'pandora|c|Pandora|Pandore|saturn|#c8c4bc', 'helene|c|Helene|Hélène|saturn|#dcdcd8',
      'telesto|c|Telesto|Télesto|saturn|#e0e0dc', 'calypso|c|Calypso|Calypso|saturn|#e4e4e0',
      'miranda|r|Miranda|Miranda|uranus|#b8b8b8', 'ariel|u|Ariel|Ariel|uranus|#c8c8c4', 'umbriel|u|Umbriel|Umbriel|uranus|#6a6a6a', 'titania|u|Titania|Titania|uranus|#b4aca4',
      'oberon|u|Oberon|Obéron|uranus|#a09488', 'puck|c|Puck|Puck|uranus|#7a7a7a', 'cordelia|c|Cordelia|Cordélia|uranus|#808080', 'ophelia|c|Ophelia|Ophélie|uranus|#858585',
      'triton|e|Triton|Triton|neptune|#e8d8d0', 'nereid|u|Nereid|Néréide|neptune|#a8a8a8', 'proteus|c|Proteus|Protée|neptune|#6a6a6a', 'larissa|c|Larissa|Larissa|neptune|#7a7a7a',
      'galatea|c|Galatea|Galatée|neptune|#808080', 'despina|c|Despina|Despina|neptune|#7f7f7f', 'naiad|c|Naiad|Naïade|neptune|#858585', 'thalassa|c|Thalassa|Thalassa|neptune|#8a8a8a',
      'charon|r|Charon|Charon|pluto|#a8a39c', 'nix|c|Nix|Nix|pluto|#d8d8d8', 'hydra|c|Hydra|Hydre|pluto|#dcdcdc', 'kerberos|c|Kerberos|Cerbère|pluto|#8a8a8a', 'styx|c|Styx|Styx|pluto|#c8c8c8',
      'dysnomia|c|Dysnomia|Dysnomie|eris|#7a7a7a', 'hiiaka|c|Hiʻiaka|Hiʻiaka|haumea|#e0e0e0', 'namaka|c|Namaka|Namaka|haumea|#d0d0d0'
    ],
    star: [
      'sun|m|Sun|Soleil||G', 'sirius|l|Sirius|Sirius|CMa|A', 'canopus|e|Canopus|Canopus|Car|F', 'arcturus|e|Arcturus|Arcturus|Boo|K', 'vega|e|Vega|Véga|Lyr|A',
      'capella|r|Capella|Capella|Aur|G', 'rigel|e|Rigel|Rigel|Ori|B', 'procyon|r|Procyon|Procyon|CMi|F', 'betelgeuse|l|Betelgeuse|Bételgeuse|Ori|M', 'achernar|r|Achernar|Achernar|Eri|B',
      'altair|r|Altair|Altaïr|Aql|A', 'aldebaran|r|Aldebaran|Aldébaran|Tau|K', 'antares|e|Antares|Antarès|Sco|M', 'spica|r|Spica|Spica|Vir|B', 'pollux|r|Pollux|Pollux|Gem|K',
      'castor|u|Castor|Castor|Gem|A', 'fomalhaut|r|Fomalhaut|Fomalhaut|PsA|A', 'deneb|r|Deneb|Deneb|Cyg|A', 'regulus|r|Regulus|Régulus|Leo|B', 'polaris|e|Polaris|Étoile polaire|UMi|F',
      'alphacentauri|l|Alpha Centauri|Alpha du Centaure|Cen|G', 'proxima|e|Proxima Centauri|Proxima du Centaure|Cen|M', 'hadar|u|Hadar|Hadar|Cen|B', 'acrux|u|Acrux|Acrux|Cru|B', 'mimosa|u|Mimosa|Mimosa|Cru|B',
      'gacrux|u|Gacrux|Gacrux|Cru|M', 'bellatrix|u|Bellatrix|Bellatrix|Ori|B', 'alnilam|u|Alnilam|Alnilam|Ori|B', 'alnitak|u|Alnitak|Alnitak|Ori|O', 'mintaka|u|Mintaka|Mintaka|Ori|O',
      'saiph|c|Saiph|Saïph|Ori|B', 'shaula|u|Shaula|Shaula|Sco|B', 'adhara|c|Adhara|Adhara|CMa|B', 'elnath|c|Elnath|Elnath|Tau|B', 'alcyone|u|Alcyone|Alcyone|Tau|B',
      'mira|r|Mira|Mira|Cet|M', 'algol|r|Algol|Algol|Per|B', 'barnard|r|Barnard\'s Star|Étoile de Barnard|Oph|M', 'etacarinae|e|Eta Carinae|Êta Carinae|Car|O', 'uyscuti|e|UY Scuti|UY Scuti|Sct|M',
      'vycma|r|VY Canis Majoris|VY Canis Majoris|CMa|M', 'tabby|r|Tabby\'s Star|Étoile de Tabby|Cyg|F', 'trappist1|e|TRAPPIST-1|TRAPPIST-1|Aqr|M', 'dubhe|u|Dubhe|Dubhe|UMa|K', 'merak|c|Merak|Merak|UMa|A',
      'alioth|c|Alioth|Alioth|UMa|A', 'mizar|u|Mizar|Mizar|UMa|A', 'alkaid|c|Alkaid|Alkaïd|UMa|B', 'rasalhague|c|Rasalhague|Rasalhague|Oph|A', 'denebola|c|Denebola|Dénébola|Leo|A',
      'thuban|u|Thuban|Thuban|Dra|A', 'vindemiatrix|c|Vindemiatrix|Vindemiatrix|Vir|G', 'albireo|u|Albireo|Albireo|Cyg|K', 'sadr|c|Sadr|Sadr|Cyg|F', 'kochab|c|Kochab|Kochab|UMi|K',
      'schedar|c|Schedar|Schédar|Cas|K', 'caph|c|Caph|Caph|Cas|F', 'alpheratz|c|Alpheratz|Alphératz|And|B', 'mirach|c|Mirach|Mirach|And|M', 'enif|c|Enif|Enif|Peg|K',
      'markab|c|Markab|Markab|Peg|B', 'hamal|c|Hamal|Hamal|Ari|K', 'menkar|c|Menkar|Menkar|Cet|M', 'diphda|c|Diphda|Diphda|Cet|K', 'nunki|c|Nunki|Nunki|Sgr|B',
      'kausaustralis|c|Kaus Australis|Kaus Australis|Sgr|B', 'zubenelgenubi|c|Zubenelgenubi|Zubenelgenubi|Lib|A', 'rasalgethi|c|Rasalgethi|Rasalgethi|Her|M', 'alphard|c|Alphard|Alphard|Hya|K', 'unukalhai|c|Unukalhai|Unukalhai|Ser|K'
    ],
    const: [
      'And|c|Andromeda|Andromède', 'Ant|c|Antlia|Machine pneumatique', 'Aps|c|Apus|Oiseau de paradis', 'Aqr|u|Aquarius|Verseau', 'Aql|c|Aquila|Aigle', 'Ara|c|Ara|Autel',
      'Ari|u|Aries|Bélier', 'Aur|c|Auriga|Cocher', 'Boo|c|Boötes|Bouvier', 'Cae|c|Caelum|Burin', 'Cam|c|Camelopardalis|Girafe', 'Cnc|u|Cancer|Cancer',
      'CVn|c|Canes Venatici|Chiens de chasse', 'CMa|c|Canis Major|Grand Chien', 'CMi|c|Canis Minor|Petit Chien', 'Cap|u|Capricornus|Capricorne', 'Car|c|Carina|Carène', 'Cas|u|Cassiopeia|Cassiopée',
      'Cen|c|Centaurus|Centaure', 'Cep|c|Cepheus|Céphée', 'Cet|c|Cetus|Baleine', 'Cha|c|Chamaeleon|Caméléon', 'Cir|c|Circinus|Compas', 'Col|c|Columba|Colombe',
      'Com|c|Coma Berenices|Chevelure de Bérénice', 'CrA|c|Corona Australis|Couronne australe', 'CrB|c|Corona Borealis|Couronne boréale', 'Crv|c|Corvus|Corbeau', 'Crt|c|Crater|Coupe', 'Cru|u|Crux|Croix du Sud',
      'Cyg|u|Cygnus|Cygne', 'Del|c|Delphinus|Dauphin', 'Dor|c|Dorado|Dorade', 'Dra|c|Draco|Dragon', 'Equ|c|Equuleus|Petit Cheval', 'Eri|c|Eridanus|Éridan',
      'For|c|Fornax|Fourneau', 'Gem|u|Gemini|Gémeaux', 'Gru|c|Grus|Grue', 'Her|c|Hercules|Hercule', 'Hor|c|Horologium|Horloge', 'Hya|c|Hydra|Hydre',
      'Hyi|c|Hydrus|Hydre mâle', 'Ind|c|Indus|Indien', 'Lac|c|Lacerta|Lézard', 'Leo|u|Leo|Lion', 'LMi|c|Leo Minor|Petit Lion', 'Lep|c|Lepus|Lièvre',
      'Lib|u|Libra|Balance', 'Lup|c|Lupus|Loup', 'Lyn|c|Lynx|Lynx', 'Lyr|u|Lyra|Lyre', 'Men|c|Mensa|Table', 'Mic|c|Microscopium|Microscope',
      'Mon|c|Monoceros|Licorne', 'Mus|c|Musca|Mouche', 'Nor|c|Norma|Règle', 'Oct|c|Octans|Octant', 'Oph|c|Ophiuchus|Ophiuchus', 'Ori|r|Orion|Orion',
      'Pav|c|Pavo|Paon', 'Peg|c|Pegasus|Pégase', 'Per|c|Perseus|Persée', 'Phe|c|Phoenix|Phénix', 'Pic|c|Pictor|Peintre', 'Psc|u|Pisces|Poissons',
      'PsA|c|Piscis Austrinus|Poisson austral', 'Pup|c|Puppis|Poupe', 'Pyx|c|Pyxis|Boussole', 'Ret|c|Reticulum|Réticule', 'Sge|c|Sagitta|Flèche', 'Sgr|u|Sagittarius|Sagittaire',
      'Sco|u|Scorpius|Scorpion', 'Scl|c|Sculptor|Sculpteur', 'Sct|c|Scutum|Écu de Sobieski', 'Ser|c|Serpens|Serpent', 'Sex|c|Sextans|Sextant', 'Tau|u|Taurus|Taureau',
      'Tel|c|Telescopium|Télescope', 'Tri|c|Triangulum|Triangle', 'TrA|c|Triangulum Australe|Triangle austral', 'Tuc|c|Tucana|Toucan', 'UMa|r|Ursa Major|Grande Ourse', 'UMi|u|Ursa Minor|Petite Ourse',
      'Vel|c|Vela|Voiles', 'Vir|u|Virgo|Vierge', 'Vol|c|Volans|Poisson volant', 'Vul|c|Vulpecula|Petit Renard'
    ],
    nebula: [
      'orionnebula|e|Orion Nebula|Nébuleuse d\'Orion|em M42|#ff6fa8 #6f8cff', 'crabnebula|e|Crab Nebula|Nébuleuse du Crabe|snr M1|#ff8a3d #3ab8ff',
      'eaglenebula|e|Eagle Nebula|Nébuleuse de l\'Aigle|em M16|#e8b45a #3a9a8a', 'ringnebula|r|Ring Nebula|Nébuleuse de l\'Anneau|pn M57|#ff5a5a #5ad8ff',
      'helixnebula|r|Helix Nebula|Nébuleuse de l\'Hélice|pn NGC 7293|#ff7a5a #4ac8d8', 'horsehead|e|Horsehead Nebula|Nébuleuse de la Tête de Cheval|dark Barnard 33|#ff4a6a #2a1a3a',
      'lagoon|u|Lagoon Nebula|Nébuleuse de la Lagune|em M8|#ff6f9f #8a6fff', 'trifid|u|Trifid Nebula|Nébuleuse Trifide|em M20|#ff5f8f #5f8fff',
      'carinanebula|r|Carina Nebula|Nébuleuse de la Carène|em NGC 3372|#ffaa5a #5a7aff', 'catseye|r|Cat\'s Eye Nebula|Nébuleuse de l\'Œil de Chat|pn NGC 6543|#5affc8 #ff5ad8',
      'dumbbell|u|Dumbbell Nebula|Nébuleuse de l\'Haltère|pn M27|#ff7a7a #5ac8ff', 'veil|u|Veil Nebula|Dentelles du Cygne|snr NGC 6960|#5ad8ff #ff6a8a',
      'rosette|u|Rosette Nebula|Nébuleuse de la Rosette|em NGC 2237|#ff4a7a #ffaa5a', 'northamerica|c|North America Nebula|Nébuleuse de l\'Amérique du Nord|em NGC 7000|#ff5a7a #ffb05a',
      'tarantula|r|Tarantula Nebula|Nébuleuse de la Tarentule|em NGC 2070|#ff7aaa #7a9aff', 'butterfly|u|Butterfly Nebula|Nébuleuse du Papillon|pn NGC 6302|#ff9a5a #8a5aff',
      'omeganebula|c|Omega Nebula|Nébuleuse Oméga|em M17|#ff6a9a #6a8aff', 'coalsack|c|Coalsack Nebula|Sac de Charbon|dark Caldwell 99|#5a6aff #1a1a2a',
      'pelican|c|Pelican Nebula|Nébuleuse du Pélican|em IC 5070|#ff6a6a #ffaa6a'
    ],
    cluster: [
      'pleiades|e|Pleiades|Pléiades|open M45|#9ac8ff', 'hyades|u|Hyades|Hyades|open Caldwell 41|#ffd8a8', 'beehive|u|Beehive Cluster|Amas de la Ruche|open M44|#fff0c8',
      'omegacen|r|Omega Centauri|Oméga du Centaure|glob NGC 5139|#ffe8b8', 'herculescluster|u|Hercules Cluster|Amas d\'Hercule|glob M13|#ffe0b0', '47tuc|r|47 Tucanae|47 Toucan|glob NGC 104|#fff0d0',
      'jewelbox|c|Jewel Box|Boîte à bijoux|open NGC 4755|#a8d8ff', 'wildduck|c|Wild Duck Cluster|Amas du Canard sauvage|open M11|#d8e8ff', 'doublecluster|c|Double Cluster|Double amas de Persée|open NGC 869|#c8e0ff'
    ],
    galaxy: [
      'milkyway|m|Milky Way|Voie lactée|barred -|#ffe8c8 #8c6bff', 'andromeda|l|Andromeda Galaxy|Galaxie d\'Andromède|spiral M31|#ffe0c0 #7a8cff',
      'triangulumgalaxy|r|Triangulum Galaxy|Galaxie du Triangle|spiral M33|#d8e0ff #6a9aff', 'lmc|e|Large Magellanic Cloud|Grand Nuage de Magellan|irr LMC|#e8e0ff #ff8ac8',
      'smc|r|Small Magellanic Cloud|Petit Nuage de Magellan|irr SMC|#e0e8ff #8ac8ff', 'whirlpool|e|Whirlpool Galaxy|Galaxie du Tourbillon|spiral M51|#ffe8d0 #5a8aff',
      'sombrero|e|Sombrero Galaxy|Galaxie du Sombrero|len M104|#fff0d8 #a88a6a', 'pinwheel|u|Pinwheel Galaxy|Galaxie du Moulinet|spiral M101|#e8f0ff #6a8aff',
      'cartwheel|r|Cartwheel Galaxy|Galaxie de la Roue de Chariot|ring ESO 350-40|#ffd8a8 #5a9aff', 'blackeye|u|Black Eye Galaxy|Galaxie de l\'Œil noir|spiral M64|#fff0e0 #6a5a4a',
      'cigar|u|Cigar Galaxy|Galaxie du Cigare|irr M82|#ffe8d8 #ff5a6a', 'm87|r|Messier 87|Messier 87|ell M87|#ffe8c8 #c8a87a',
      'centaurusa|u|Centaurus A|Centaurus A|len NGC 5128|#ffe0c0 #5a4a3a', 'bode|u|Bode\'s Galaxy|Galaxie de Bode|spiral M81|#fff0d8 #8aa0ff',
      'antennae|r|Antennae Galaxies|Galaxies des Antennes|merge NGC 4038|#ffd8e8 #8a8aff', 'hoag|r|Hoag\'s Object|Objet de Hoag|ring PGC 54559|#fff0c8 #6ad8ff',
      'sgra|m|Sagittarius A*|Sagittarius A*|bh Sgr A*|#ffaa3a #ff4a2a', 'm87bh|l|M87*|M87*|bh M87*|#ffb04a #ff5a2a', 'cygx1|e|Cygnus X-1|Cygnus X-1|bh Cyg X-1|#6ac8ff #8c6bff'
    ],
    small: [
      'halley|l|Halley\'s Comet|Comète de Halley|1P/Halley|comet', 'halebopp|e|Comet Hale-Bopp|Comète Hale-Bopp|C/1995 O1|comet', 'hyakutake|r|Comet Hyakutake|Comète Hyakutake|C/1996 B2|comet',
      'sl9|e|Shoemaker-Levy 9|Shoemaker-Levy 9|D/1993 F2|comet', '67p|r|Churyumov-Gerasimenko|Tchourioumov-Guérassimenko|67P|comet', 'encke|u|Encke\'s Comet|Comète d\'Encke|2P/Encke|comet',
      'swifttuttle|u|Swift-Tuttle|Swift-Tuttle|109P|comet', 'tempel1|u|Tempel 1|Tempel 1|9P|comet', 'neowise|r|Comet NEOWISE|Comète NEOWISE|C/2020 F3|comet',
      'wild2|c|Wild 2|Wild 2|81P|comet', 'oumuamua|e|ʻOumuamua|ʻOumuamua|1I/2017 U1|rock', 'borisov|u|Borisov|Borissov|2I/2019 Q4|comet',
      'vesta|r|Vesta|Vesta|4 Vesta|rock', 'pallas|u|Pallas|Pallas|2 Pallas|rock', 'bennu|r|Bennu|Bennu|101955 Bennu|rock', 'ryugu|u|Ryugu|Ryugu|162173 Ryugu|rock',
      'eros|u|Eros|Éros|433 Eros|rock', 'apophis|r|Apophis|Apophis|99942 Apophis|rock', 'itokawa|c|Itokawa|Itokawa|25143 Itokawa|rock', 'arrokoth|r|Arrokoth|Arrokoth|486958 Arrokoth|rock'
    ],
    mission: [
      'sputnik1|l|Sputnik 1|Spoutnik 1|1957|sat', 'sputnik2|r|Sputnik 2|Spoutnik 2|1957|sat', 'vostok1|e|Vostok 1|Vostok 1|1961|capsule', 'apollo11|m|Apollo 11|Apollo 11|1969|lander',
      'apollo13|r|Apollo 13|Apollo 13|1970|capsule', 'voyager1|l|Voyager 1|Voyager 1|1977|probe', 'voyager2|e|Voyager 2|Voyager 2|1977|probe', 'pioneer10|r|Pioneer 10|Pioneer 10|1972|probe',
      'hubble|e|Hubble Space Telescope|Télescope spatial Hubble|1990|scope', 'jwst|l|James Webb Space Telescope|Télescope spatial James Webb|2021|webb', 'iss|e|International Space Station|Station spatiale internationale|1998|station',
      'mir|r|Mir|Station Mir|1986|station', 'skylab|c|Skylab|Skylab|1973|station', 'cassini|e|Cassini-Huygens|Cassini-Huygens|1997|probe', 'rosetta|r|Rosetta|Rosetta|2004|probe',
      'curiosity|r|Curiosity|Curiosity|2011|rover', 'perseverance|r|Perseverance|Perseverance|2020|rover', 'ingenuity|r|Ingenuity|Ingenuity|2020|heli', 'sojourner|u|Sojourner|Sojourner|1996|rover',
      'spirit|c|Spirit|Spirit|2003|rover', 'opportunity|u|Opportunity|Opportunity|2003|rover', 'newhorizons|e|New Horizons|New Horizons|2006|probe', 'juno|u|Juno|Juno|2011|probe',
      'galileo|u|Galileo|Galileo|1989|probe', 'kepler|u|Kepler|Kepler|2009|scope', 'gaia|u|Gaia|Gaia|2013|scope', 'parker|r|Parker Solar Probe|Sonde solaire Parker|2018|probe',
      'luna9|u|Luna 9|Luna 9|1966|lander', 'change4|u|Chang\'e 4|Chang\'e 4|2018|lander', 'viking1|u|Viking 1|Viking 1|1975|lander', 'mariner4|c|Mariner 4|Mariner 4|1964|probe',
      'venera7|c|Venera 7|Venera 7|1970|lander', 'hayabusa2|u|Hayabusa2|Hayabusa2|2014|probe', 'chandrayaan3|u|Chandrayaan-3|Chandrayaan-3|2023|lander', 'artemis1|u|Artemis I|Artemis I|2022|capsule'
    ]
  };
  A.SETS = Object.keys(RAW);
  A.ITEMS = [];
  A.BY = {};
  A.SETS.forEach(set => RAW[set].forEach(line => {
    const p = line.split('|');
    const id = set === 'const' ? 'c-' + p[0] : p[0];
    if (A.BY[id]) throw new Error('atlas dup ' + id);
    const it = { id, set, r: p[1], en: p[2], fr: p[3], v: set === 'const' ? p[0] : p[4] || '', a: p[5] || '' };
    A.ITEMS.push(it); A.BY[id] = it;
  }));
  A.POOL = {};
  A.RAR.forEach(r => { A.POOL[r] = A.ITEMS.filter(i => i.r === r).map(i => i.id); });
  A.roll = (cap, rnd) => {
    const C = A.CAPS.find(c => c.id === cap); let x = rnd() * 100, r = 'c';
    for (const k of A.RAR) { const o = C.odds[k]; if (x < o) { r = k; break; } x -= o; r = k; }
    if (!C.odds[r]) r = A.RAR.find(k => C.odds[k]);
    const P = A.POOL[r];
    return P[Math.floor(rnd() * P.length)];
  };
  globalThis.MVAtlas = A;
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})();
