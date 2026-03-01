function sortMapByKeyLength(map) {
  const sorted = [];
  for (const key in map) {
    sorted.push([key, map[key]]);
  }
  sorted.sort(function (a, b) {
    return b[0].length - a[0].length;
  });
  return sorted;
}

function matchByKey(input, mapping) {
  for (const entry of mapping) {
    if (input.startsWith(entry[0])) {
      return entry;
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
      this.sorted_tags = Object.freeze(sortMapByKeyLength(this.tags));
    }
    return this.sorted_tags;
  }

  constructor(prefix = undefined) {
    this.prefix = prefix;
  }

  parse(input, index, category) {
    let tokens = [];
    if(this.prefix !== undefined && input.charAt(index) === this.prefix) {
      index++;
      let result = matchByKey(input.substring(index), this.getTags());
      if (result !== null) { // Predefined length
        tokens.push(...result);
        index += result[0].length;
      }
    }
    return new ParseResult(category, tokens, index);
  }
}

class SpeciesParser extends Parser {
  tags = {
    "?": "Unknown Creature",
    "D": "Dragon",
    "Da": "Amphitere",
    "Dc": "Draconid",
    "Dd": "Dragonette",
    "De": "Eastern Dragon",
    "Df": "Faerie Dragon",
    "Dh": "Hydra",
    "Di": "Dimar",
    "Dl": "Dracolich",
    "Dp": "Pernese Dragon",
    "Dr": "Turtle Dragon",
    "Ds": "Serpent",
    "Dss": "Sea Serpent",
    "Dsf": "Fire Serpent",
    "Dt": "Tarrasque",
    "Du": "Pseudodragon",
    "Dv": "Wyvern",
    "Dw": "Western Dragon",
    "Dy": "Wyrm",

    "H": "Human",
    "Ha": "Ape",
    "Hd": "Dwarf",
    "He": "Elf",
    "Hew": "Wood Elf",
    "Hf": "Faerie",
    "Hi": "Giant",
    "Hg": "Gnome",
    "Hh": "Hobbit",
    "Hk": "Kender",
    "Hy": "Nymph",
    "Ht": "Troll",
    "Hw": "Wolfman",

    "A": "Amphibian",
    "Af": "Frog",
    "An": "Newt",
    "As": "Salamander",
    "At": "Toad",

    "B": "Bird",
    "Bc": "Crow",
    "Be": "Eagle",
    "Bh": "Hawk",
    "Bp": "Phoenix",
    "Br": "Raven",

    "C": "Crustacean",
    "Cc": "Crab",
    "Cl": "Lobster",
    "Cs": "Shrimp",

    "S": "Dinosaur",
    "Sa": "Allosaur",
    "Sc": "Triceratops",
    "Sp": "Apatosaur",
    "Ss": "Stegosaur",
    "St": "Tyrannosaur",
    "Sv": "Velociraptor",

    "E": "Extraterrestrial",
    "Ed": "Dalek",
    "Et": "Tribble",

    "F": "Fish",
    "Fh": "Seahorse",
    "Ff": "Freshwater Fish",
    "Ffg": "Goldfish",
    "Fft": "Trout",
    "Fs": "Shark",

    "M": "Mammal",
    "Ma": "Bat",
    "Mb": "Bear",
    "Mc": "Canine",
    "Mcd": "Domestic Dog",
    "Mcf": "Fox",
    "Mcw": "Wolf",
    "Mf": "Feline",
    "Mfb": "Black Panther",
    "Mfc": "Cheetah",
    "Mfd": "Domestic Cat",
    "Mfp": "Leopard",
    "Mfps": "Snow Leopard",
    "Mfl": "Lion",
    "Mfx": "Lynx",
    "Mfa": "Panther",
    "Mfu": "Puma",
    "Mft": "Tiger",
    "Mh": "Horse",
    "Mm": "Monkey",
    "Mmg": "Gibbon",
    "Mp": "Polecat",
    "Mpf": "Ferret",
    "Mpm": "Mink",
    "Mr": "Rodent",
    "Mrg": "Gerbil",
    "Mrh": "Hamster",
    "Mrm": "Mouse",
    "Mrr": "Rat",
    "Mrs": "Squirrel",

    "O": "Mollusc",
    "Oc": "Cuttlefish",
    "Ol": "Limpet",
    "Oo": "Octopus",
    "Oy": "Oyster",
    "Os": "Snail",

    "Y": "Mythical Creature",
    "Yc": "Centaur",
    "Yy": "Cyclops",
    "Yg": "Golem",
    "Yh": "Hellhound",
    "Ym": "Minotaur",
    "Yp": "Pegasus",
    "Yt": "Satyr",
    "Ys": "Sphinx",

    "P": "Plant",
    "Pc": "Cactus",
    "Pf": "Fungus",
    "Pt": "Tree",
    "Pta": "Ash Tree",
    "Pte": "Elm Tree",
    "Pto": "Oak Tree",

    "R": "Reptile",
    "Ra": "Alligator/Crocodile",
    "Rc": "Chameleon",
    "Rg": "Gecko",
    "Rk": "Komodo Dragon",
    "Rl": "Lizard",
    "Rn": "Skink",
    "Rnf": "Fire Skink",
    "Rs": "Snake",
    "Rt": "Turtle",

    "Q": "Spirit",
    "Qa": "Angel",
    "Qd": "Devil/Demon",
    "Qg": "Ghost",
    "Qi": "Imp",
    "Qp": "Poltergeist",
    "Qs": "Spectre",
    "Qw": "Will-O-The-Wisp",

    "U": "Undead",
    "Ug": "Ghoul",
    "Uv": "Vampire",
    "Uz": "Zombie"
  };

  parse(input, index) {
    let tokens = [];
    let base_species = matchByKey(input.substring(index), this.getTags());
    if (base_species !== null) {
      tokens.push(base_species);
      index += base_species[0].length;
    }
    if (input.charAt(index) === "^") {
      let result = this.parse(input, ++index);
      if (result.end_index !== index) {
        tokens.push(["{SHAPED}", "With the features of"]);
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
        tokens.push(["{CROSSED}", "Crossed with"]);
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
        tokens.push(["{TRAPPED}", "In the body of"]);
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
  tags = {
    "?": "Unknown Gender",
    "f": "Female",
    "h": "Hermaphrodite",
    "m": "Male",
    "n": "Neuter",
    "p": "Pseudo-hermaphrodite"
  };

  parseNextGender(input, index) {
    let tokens = [];
    if (input.charAt(index) === "\"") {
      index++;
      let gender_string = "";
      let curchar = null;
      while ((curchar = input.charAt(index++)) !== "\"") {
        gender_string += curchar;
      }
      tokens.push(["{CUSTOM}", gender_string]);
    }
    else if (input.charAt(index) === ">") {
      index++;
      tokens.push(["{TRANSITION}", "Transitioning to"]);
    }
    else if (input.charAt(index) === "/") {
      index++;
      tokens.push(["{MISMATCH}", "In the body of"]);
    }
    else {
      let base_gender = matchByKey(input.substring(index), this.getTags());
      if (base_gender !== null) {
        index += base_gender[0].length;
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
  tags = { // "I am {x}
    "+++!": "Celestial",
    "+++": "Mistaken for mountain ranges",
    "++": "Unable to see my own tail on a foggy day",
    "+": "Godzilla-sized",
    "": "Draco-sized",
    "-": "Human-sized",
    "--": "Dog-sized",
    "---": "Pocket-sized",
    "---!": "Microscopic",
    "~": "Variable in length",
    "^": "The size of one dragon"
  };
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
        let result = matchByKey(input.substring(index), this.getTags());
        if (result !== null) { // Predefined length
          tokens.push(...result);
          index += result[0].length;
        }
      }
    }
    return new ParseResult("length", tokens, index);
  }
}

class WidthParser extends Parser {
  tags = {
    "+++!": "I am Athelind! My belly is several galaxies wide!",
    "+++": "Planets crack when I land",
    "++": "My digestion has been known to cause earthquakes",
    "+": "I move by rolling",
    "": "I am average width",
    "-": "I am slightly on the slim side",
    "--": "I am serpentine",
    "---": "I am a string with wings",
    "---!": "I am one-dimensional",
    "~": "My width varies"
  };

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
        tokens["shapes"] = result.tokens;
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

console.log(JSON.stringify(new DC2Parser().parse("DC2.~Dw/H^DwGmLW"), null, 2));
