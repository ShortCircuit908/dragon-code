function sortTagsByLength(tags) {
  const sorted = [...tags];
  sorted.sort(function (a, b) {
    return b.length - a.length;
  });
  return sorted;
}

function matchTag(input, tags) {
  for (const tag of tags) {
    if (input.startsWith(tag)) {
      return tag;
    }
  }
  return null;
}

class MalformedCodeError extends Error {
  constructor(input, index, message = `Malformed code at index ${index}`) {
    super(message + ": " + input.substring(index));
  }
}

class ParseResult {
  category = "";
  tokens = [];
  end_index = 0;

  constructor(category, tokens, end_index) {
    this.category = category;
    this.tokens = tokens;
    this.end_index = end_index;
  }
}

class Parser {
  tags = undefined;
  sorted_tags = undefined;
  prefix = undefined;

  getTags() {
    if (this.sorted_tags === undefined && this.tags !== undefined) {
      this.sorted_tags = Object.freeze(sortTagsByLength(this.tags));
    }
    return this.sorted_tags;
  }

  constructor(prefix = undefined) {
    this.prefix = prefix;
  }

  parse(input, index, category) {
    let tokens = [];
    if (this.prefix !== undefined && input.charAt(index) === this.prefix) {
      index++;
      let result = matchTag(input.substring(index), this.getTags());
      if (result !== null) { // Predefined length
        tokens.push(result);
        index += result.length;
      }
    }
    return new ParseResult(category, tokens, index);
  }
}

class SpeciesParser extends Parser {
  tags = [
    "?",
    "D",
    "Da",
    "Dc",
    "Dd",
    "De",
    "Df",
    "Dh",
    "Di",
    "Dl",
    "Dp",
    "Dr",
    "Ds",
    "Dss",
    "Dsf",
    "Dt",
    "Du",
    "Dv",
    "Dw",
    "Dy",

    "H",
    "Ha",
    "Hd",
    "He",
    "Hew",
    "Hf",
    "Hi",
    "Hg",
    "Hh",
    "Hk",
    "Hy",
    "Ht",
    "Hw",

    "A",
    "Af",
    "An",
    "As",
    "At",

    "B",
    "Bc",
    "Be",
    "Bh",
    "Bp",
    "Br",

    "C",
    "Cc",
    "Cl",
    "Cs",

    "S",
    "Sa",
    "Sc",
    "Sp",
    "Ss",
    "St",
    "Sv",

    "E",
    "Ed",
    "Et",

    "F",
    "Fh",
    "Ff",
    "Ffg",
    "Fft",
    "Fs",

    "M",
    "Ma",
    "Mb",
    "Mc",
    "Mcd",
    "Mcf",
    "Mcw",
    "Mf",
    "Mfb",
    "Mfc",
    "Mfd",
    "Mfp",
    "Mfps",
    "Mfl",
    "Mfx",
    "Mfa",
    "Mfu",
    "Mft",
    "Mh",
    "Mm",
    "Mmg",
    "Mp",
    "Mpf",
    "Mpm",
    "Mr",
    "Mrg",
    "Mrh",
    "Mrm",
    "Mrr",
    "Mrs",

    "O",
    "Oc",
    "Ol",
    "Oo",
    "Oy",
    "Os",

    "Y",
    "Yc",
    "Yy",
    "Yg",
    "Yh",
    "Ym",
    "Yp",
    "Yt",
    "Ys",

    "P",
    "Pc",
    "Pf",
    "Pt",
    "Pta",
    "Pte",
    "Pto",

    "R",
    "Ra",
    "Rc",
    "Rg",
    "Rk",
    "Rl",
    "Rn",
    "Rnf",
    "Rs",
    "Rt",

    "Q",
    "Qa",
    "Qd",
    "Qg",
    "Qi",
    "Qp",
    "Qs",
    "Qw",

    "U",
    "Ug",
    "Uv",
    "Uz"
  ];

  parse(input, index) {
    let tokens = [];
    let base_species = matchTag(input.substring(index), this.getTags());
    if (base_species !== null) {
      tokens.push(base_species);
      index += base_species.length;
    }
    if (input.charAt(index) === "^") {
      let result = this.parse(input, ++index);
      if (result.end_index !== index) {
        tokens.push("{SHAPED}");
        tokens.push(...result.tokens);
        index = result.end_index;
      }
      else {
        throw new MalformedCodeError(input, index);
      }
    }
    else if (input.charAt(index) === "+") {
      let result = this.parse(input, ++index);
      if (result.end_index !== index) {
        tokens.push("{CROSSED}");
        tokens.push(...result.tokens);
        index = result.end_index;
      }
      else {
        throw new MalformedCodeError(input, index);
      }
    }
    else if (input.charAt(index) === "[") {
      let result = this.parse(input, ++index);
      if (result.end_index !== index) {
        tokens.push("{TRAPPED}");
        tokens.push(...result.tokens);
        index = result.end_index;
      }
      else {
        throw new MalformedCodeError(input, index);
      }
      if (input.charAt(index) !== "]") {
        throw new MalformedCodeError(input, index, `Missing closing "]" at index ${index}`);
      }
      index++;
    }
    return new ParseResult("species", tokens, index);
  }
}

class GenderParser extends Parser {
  tags = [
    "?",
    "f",
    "h",
    "m",
    "n",
    "p"
  ];

  parseNextGender(input, index) {
    let tokens = [];
    if (input.charAt(index) === "\"") {
      index++;
      let gender_string = "";
      let curchar = null;
      while ((curchar = input.charAt(index++)) !== "\"") {
        gender_string += curchar;
      }
      tokens.push("{CUSTOM}");
    }
    else if (input.charAt(index) === ">") {
      index++;
      tokens.push("{TRANSITION}");
    }
    else if (input.charAt(index) === "/") {
      index++;
      tokens.push("{MISMATCH}");
    }
    else {
      let base_gender = matchTag(input.substring(index), this.getTags());
      if (base_gender !== null) {
        index += base_gender.length;
        tokens.push(base_gender);
      }
    }
    return new ParseResult("gender", tokens, index);
  }

  parse(input, index) {
    let tokens = [];
    if (input.charAt(index) === "G") {
      index++;
      if (input.charAt(index) === "~") { // Variable gender
        index++;
        if (input.charAt(index) === "(") { // Genders are specified
          index++;
          while (true) {
            let result = this.parseNextGender(input, index);
            if (result.end_index !== index) {
              tokens.push(...result.tokens);
              index = result.end_index;
            }
            else {
              break;
            }
          }
          if (input.charAt(index) !== ")") {
            throw new MalformedCodeError(input, index, `Missing closing ")" at index ${index}`);
          }
          index++;
        }
        else {
          tokens.push(["G~", "Variable Gender"]);
        }
      }
      while (true) {
        let result = this.parseNextGender(input, index);
        if (result.end_index !== index) {
          tokens.push(...result.tokens);
          index = result.end_index;
        }
        else {
          break;
        }
      }
    }
    return new ParseResult("gender", tokens, index);
  }
}

class LengthParser extends Parser {
  tags = [
    "+++!",
    "+++",
    "++",
    "+",
    "",
    "-",
    "--",
    "---",
    "---!",
    "~",
    "^"
  ];
  limb_modifiers = {
    "a": "{ARM}",
    "l": "{LEG}",
    "n": "{NECK+HEAD}",
    "t": "{TAIL}",
    "w": "{WINGSPAN}"
  };

  parse(input, index) {
    let tokens = [];
    if (input.charAt(index) === "L") {
      index++;
      // Try parsing the following chars as numbers for custom lengths
      let length_string = "";
      let curchar = null;
      while (/\d/.test(curchar = input.charAt(index))) {
        length_string += curchar;
        index++;
      }
      if (length_string.length > 0) { // Leading characters are numbers, this must be a custom length
        let unit = input.charAt(index);
        if (!/[ifycmk]/.test(unit)) {
          throw new MalformedCodeError(input, index, `Invalid length unit at index ${index}`);
        }
        tokens.push(["{TOTAL_LENGTH}", length_string, unit]);
        index++;
        while (/\d/.test(curchar = input.charAt(index))) { // If more digits follow, these must be limb modifiers
          let length_string = "";
          let curchar = null;
          while (/\d/.test(curchar = input.charAt(index))) {
            length_string += curchar;
            index++;
          }
          let appendage = input.charAt(index);
          if (this.limb_modifiers[appendage] === undefined) {
            throw new MalformedCodeError(input, index, `Invalid appendage length modifier at index ${index}`);
          }
          tokens.push([this.limb_modifiers[appendage], length_string, unit]);
          index++;
        }
      }
      else { // Predefined length
        let result = matchTag(input.substring(index), this.getTags());
        if (result !== null) { // Predefined length
          tokens.push(result);
          index += result.length;
        }
      }
    }
    return new ParseResult("length", tokens, index);
  }
}

class WidthParser extends Parser {
  tags = [
    "+++!",
    "+++",
    "++",
    "+",
    "",
    "-",
    "--",
    "---",
    "---!",
    "~"
  ];

  constructor() {
    super("W");
  }

  parse(input, index) {
    return super.parse(input, index, "width");
  }
}

class DC2Parser extends Parser {
  species_parser = new SpeciesParser();
  attribute_parsers = [
    new GenderParser(),
    new LengthParser(),
    new WidthParser()
  ];

  parseNextAttribute(input, index) {
    for (const parser of this.attribute_parsers) {
      const result = parser.parse(input, index);
      if (result.end_index !== index) {
        return new ParseResult(result.category, result.tokens, result.end_index);
      }
    }
    return null;
  }

  parse(input, index = 0) {
    if (!input.startsWith("DC2.")) {
      throw new MalformedCodeError(input, index, "Dragon Code 2 string must begin with \"DC2.\"");
    }
    index += "DC2.".length;
    let tokens = {};
    if (input.charAt(index) === "~") { // Shape changer
      let shapes = [];
      index++;
      let shape = {};
      while (true) {
        // Parse species from start of index
        {
          let result = this.species_parser.parse(input, index);
          if (result.end_index !== index) { // Found a valid species
            shape[result.category] = result.tokens;
            index = result.end_index;
          }
          else {
            throw new Error("Species tag must follow shapechanger modifier at index " + index);
          }
        }
        // Check for unique attributes in braces
        if (input.charAt(index) === "{") {
          index++;
          while (true) {
            let result = this.parseNextAttribute(input, index);
            if (result !== null && result.end_index !== index) { // Found an attribute to parse
              if (shape[result.category] === undefined) {
                shape[result.category] = [];
              }
              shape[result.category].push(...result.tokens);
              index = result.end_index;
            }
            else { // No valid attributes left
              if (input.charAt(index) !== "}") {
                throw new MalformedCodeError(input, index, `Missing closing "}" at index ${index}`);
              }
              index++;
              break;
            }
          }
        }
        shapes.push(shape);
        shape = {};
        if (input.charAt(index) === "/") { // there is another species to parse
          index++;
        }
        else {
          break;
        }
      }
      tokens["shapes"] = shapes;
    }
    else { // Not a shapechanger, very easy!
      let result = this.species_parser.parse(input, index);
      if (result.end_index !== index) { // Found a valid species
        tokens["shapes"] = {[result.category]: result.tokens};
        index = result.end_index;
      }
      else {
        throw new Error("Code must begin with species tag at index " + index);
      }
    }
    // Parse remaining attribute tags
    while (true) {
      let result = this.parseNextAttribute(input, index);
      if (result !== null && result.end_index !== index) { // Found an attribute to parse
        if (tokens[result.category] === undefined) {
          tokens[result.category] = [];
        }
        tokens[result.category].push(...result.tokens);
        index = result.end_index;
      }
      else {
        if (index === input.length) {
          break;
        }
        throw new MalformedCodeError(input, index);
      }
    }
    return new ParseResult("DC2", tokens, index);
  }
}

class Translator {
  category = undefined;
  translation = undefined;

  translate(tokens) {
  }

  formatString(format, ...data) {
    const simple_pattern = /\{(\d*)}/;
    let formatted = format;
    let arg_index = 0;
    while (true) {
      let result = simple_pattern.exec(formatted);
      if (result) {
        let explicit_index = parseInt(result[1]);
        if (isNaN(explicit_index)) {
          explicit_index = arg_index++;
          if (explicit_index >= data.length) {
            break;
          }
        }
        else if (explicit_index >= data.length) {
          throw new Error("Argument index out of range: " + explicit_index);
        }
        formatted = formatted.replace(result[0], data[explicit_index]);
      }
      else {
        break;
      }
    }
    return formatted;
  }
}

class SimpleTranslator extends Translator {
  translate(tokens) {
    if (tokens.length > 0) {
      return this.formatString(this.translation.phrases.preset, tokens[0]);
    }
  }
}

class SpeciesTranslator extends Translator {
  category = "species";
  translation = {
    modifiers: {
      shaped: "{} with the features of {}",
      form_trapped: "{} trapped in the body of {}",
      crossed: "{} crossed with {}"
    },
    tags: {
      "?": "an unknown creature",
      "D": "a dragon",
      "Da": "an amphitere",
      "Dc": "a draconid",
      "Dd": "a dragonette",
      "De": "an Eastern dragon",
      "Df": "a faerie dragon",
      "Dh": "a hydra",
      "Di": "a dimar",
      "Dl": "a dracolich",
      "Dp": "a pernese dragon",
      "Dr": "a turtle dragon",
      "Ds": "a serpent",
      "Dss": "a sea serpent",
      "Dsf": "a fire serpent",
      "Dt": "a tarrasque",
      "Du": "a pseudodragon",
      "Dv": "a wyvern",
      "Dw": "a Western dragon",
      "Dy": "a wyrm",
      "H": "a human",
      "Ha": "an ape",
      "Hd": "a dwarf",
      "He": "an elf",
      "Hew": "a wood elf",
      "Hf": "a faerie",
      "Hi": "a giant",
      "Hg": "a gnome",
      "Hh": "a hobbit",
      "Hk": "a kender",
      "Hy": "a nymph",
      "Ht": "a troll",
      "Hw": "a wolfman",
      "A": "an amphibian",
      "Af": "a frog",
      "An": "a newt",
      "As": "a salamander",
      "At": "a toad",
      "B": "a bird",
      "Bc": "a crow",
      "Be": "an eagle",
      "Bh": "a hawk",
      "Bp": "a phoenix",
      "Br": "a raven",
      "C": "a crustacean",
      "Cc": "a crab",
      "Cl": "a lobster",
      "Cs": "a shrimp",
      "S": "a dinosaur",
      "Sa": "an allosaur",
      "Sc": "a triceratops",
      "Sp": "an apatosaur",
      "Ss": "a stegosaur",
      "St": "a tyrannosaur",
      "Sv": "a velociraptor",
      "E": "an extraterrestrial",
      "Ed": "a Dalek",
      "Et": "a tribble",
      "F": "a fish",
      "Fh": "a seahorse",
      "Ff": "a freshwater fish",
      "Ffg": "a goldfish",
      "Fft": "a trout",
      "Fs": "a shark",
      "M": "a mammal",
      "Ma": "a bat",
      "Mb": "a bear",
      "Mc": "a canine",
      "Mcd": "a domestic dog",
      "Mcf": "a fox",
      "Mcw": "a wolf",
      "Mf": "a feline",
      "Mfb": "a black panther",
      "Mfc": "a cheetah",
      "Mfd": "a domestic cat",
      "Mfp": "a leopard",
      "Mfps": "a snow leopard",
      "Mfl": "a lion",
      "Mfx": "a lynx",
      "Mfa": "a panther",
      "Mfu": "a puma",
      "Mft": "a tiger",
      "Mh": "a horse",
      "Mm": "a monkey",
      "Mmg": "a gibbon",
      "Mp": "a polecat",
      "Mpf": "a ferret",
      "Mpm": "a mink",
      "Mr": "a rodent",
      "Mrg": "a gerbil",
      "Mrh": "a hamster",
      "Mrm": "a mouse",
      "Mrr": "a rat",
      "Mrs": "a squirrel",
      "O": "a mollusc",
      "Oc": "a cuttlefish",
      "Ol": "a limpet",
      "Oo": "an octopus",
      "Oy": "an oyster",
      "Os": "a snail",
      "Y": "a mythical creature",
      "Yc": "a centaur",
      "Yy": "a cyclops",
      "Yg": "a golem",
      "Yh": "a hellhound",
      "Ym": "a minotaur",
      "Yp": "a pegasus",
      "Yt": "a satyr",
      "Ys": "a sphinx",
      "P": "a plant",
      "Pc": "a cactus",
      "Pf": "a fungus",
      "Pt": "a tree",
      "Pta": "esh tree",
      "Pte": "an elm tree",
      "Pto": "an oak tree",
      "R": "a reptile",
      "Ra": "an alligator or crocodile",
      "Rc": "a chameleon",
      "Rg": "a gecko",
      "Rk": "a Komodo Dragon",
      "Rl": "a lizard",
      "Rn": "a skink",
      "Rnf": "a fire skink",
      "Rs": "a snake",
      "Rt": "a turtle",
      "Q": "a spirit",
      "Qa": "an angel",
      "Qd": "a devil or demon",
      "Qg": "a ghost",
      "Qi": "an imp",
      "Qp": "a poltergeist",
      "Qs": "a spectre",
      "Qw": "a will-o-the-wisp",
      "U": "an undead creature",
      "Ug": "a ghoul",
      "Uv": "a vampire",
      "Uz": "a zombie"
    }
  };

  translate(tokens) {
    if (tokens.length === 1) {
      return this.translation.tags[tokens[0]];
    }
    let builder = "";
    let token_index = 0;
    while (token_index < tokens.length) {
      let token = tokens[token_index++];
      let format = null;
      switch (token) {
        case "{SHAPED}":
          format = this.translation.modifiers.shaped;
          break;
        case "{TRAPPED}":
          format = this.translation.modifiers.form_trapped;
          break;
        case "{CROSSED}":
          format = this.translation.modifiers.crossed;
          break;
        default:
          builder += this.translate([token]);
          continue;
      }
      token = tokens[token_index++];
      builder = this.formatString(format, builder, this.translate([token]));
      token_index++;
    }
    return builder;
  }
}

class ShapeTranslator extends Translator {
  species_translator = undefined;
  attribute_translators = undefined;
  category = "shape";
  translation = {
    phrases: {
      primary_identity: "I am {}. {}\n",
      shapechanger_identity: "I am a shapechanger with these forms:\n{}\n",
      shapechanger_common: "All of my forms share these traits: {}."
    }
  };

  constructor(species_translator, attribute_translators) {
    super();
    this.species_translator = species_translator;
    this.attribute_translators = attribute_translators;
  }

  translate(tokens) {
    if (Array.isArray(tokens)) {
      let top_phrase = this.translation.phrases.shapechanger_identity;
      let builder = "";
      for (const shape of tokens) {
        builder += this.translate(shape);
      }
      return this.formatString(top_phrase, builder);
    }
    else {
      let top_phrase = this.translation.phrases.primary_identity;
      return this.formatString(top_phrase, this.species_translator.translate(tokens.species));
    }
  }
}

class GenderTranslator extends Translator {
  category = "gender";
  translation = {
    phrases: {
      single: "I am {}. ",
      variable: "I vary between these genders: {}. ",
      transition: "{1} transitioning to {2}",
      differing: "{1} in a {2} body"
    },
    tags: {
      "?": "unknown gender",
      "f": "female",
      "h": "a hermaphrodite",
      "m": "a male",
      "n": "neuter",
      "p": "pseudo-hermaphrodite"
    }
  };
}

class LengthTranslator extends Translator {
  category = "length";
  translation = {
    phrases: {
      preset: "I am {}. ",
      unit_format: "{1}{2}",
      limbs: {
        arms: "My arms are {}. ",
        legs: "My legs are {}. ",
        neck: "My neck & head are {}. ",
        tail: "My tail is {}. ",
        wings: "My wings are {} across. "
      }
    },
    tags: {
      "+++!": "celestial",
      "+++": "often mistaken for a mountain range",
      "++": "unable to see my own tail on a foggy day",
      "+": "godzilla-sized",
      "": "draco-sized; about as normal as dragons get",
      "-": "human-sized",
      "--": "dog-sized",
      "---": "a pocket dragon",
      "---!": "microscopic",
      "~": "variable in length",
      "^": "the size of one dragon"
    },
    units: {
      "i": [" inch", " inches"],
      "f": [" foot", " feet"],
      "y": [" yard", " yards"],
      "c": ["cm", "cm"],
      "m": ["m", "m"],
      "k": ["km", "km"]
    }
  };
}

class WidthTranslator extends SimpleTranslator {
  category = "width";
  translation = {
    phrases: {
      preset: "{} "
    },
    tags: {
      "+++!": "I am Athelind! My belly is now several galaxies wide!",
      "+++": "Planets have been known to crack in half with my arrival!",
      "++": "My digestion of food has been known to cause earthquakes",
      "+": "I move by rolling. Flying has always been an effort for me.",
      "": "What can I say? I'm normal, except for a few feasts here or there.",
      "-": "I'm slightly on the slim side.",
      "--": "I'm serpentine.",
      "---": "I'm a string with wings!",
      "---!": "I'm one-dimensional! I disappear when viewed from head-on.",
      "~": "My width varies."
    }
  };
}

class DC2Translator {
  species_translator = new SpeciesTranslator();
  attribute_translators = [
    new GenderTranslator(),
    new LengthTranslator(),
    new WidthTranslator()
  ];
  shape_translator = new ShapeTranslator(this.species_translator, this.attribute_translators);

  constructor(translations = null) {
    if (translations !== undefined && translations !== null) {
      this.importTranslations(translations);
    }
  }

  translate(dragon_code) {
    if (typeof dragon_code !== "object" || dragon_code.category !== "DC2") {
      throw new Error("Unable to translate input");
    }
    let builder = "";
    builder += this.shape_translator.translate(dragon_code.tokens.shapes);
    return builder;
  }

  exportTranslations() {
    let translations = {};
    let all_translators = [this.shape_translator, this.species_translator, ...this.attribute_translators];
    for (const translator of all_translators) {
      translations[translator.category] = translator.translation;
    }
    return translations;
  }

  importTranslations(translations) {
    let all_translators = [this.shape_translator, this.species_translator, ...this.attribute_translators];
    for (const translator of all_translators) {
      const value = translations[translator.category];
      if (value !== undefined) {
        translator.translation = {...translator.translation, ...value};
      }
    }
  }
}

let parsed = new DC2Parser().parse("DC2.~Dw/H^Dw{Gf}GmL10m2tW");
console.log(JSON.stringify(parsed, null, 2));
console.log(new DC2Translator().translate(parsed));
