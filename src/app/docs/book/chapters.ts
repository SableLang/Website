import type { Chapter } from '../types';

/*
 * The book's chapters in reading order, laid out the way The Swift Programming Language is: a welcome and a tour,
 * a guide that builds the language up one idea at a time (each chapter uses only what came before it), and a
 * reference that states each part of the language completely. The sidebar shows them in exactly this order.
 */

const WELCOME = 'Welcome to Sable';
const GUIDE = 'Language Guide';
const REFERENCE = 'Language Reference';

export const CHAPTERS: readonly Chapter[] = [
  // ------------------------------------------------------------------ welcome
  {
    slug: 'about',
    part: WELCOME,
    title: 'About Sable',
    description: 'What Sable is for, the ideas it is built on, and what it deliberately leaves out.'
  },
  {
    slug: 'getting-started',
    part: WELCOME,
    title: 'Getting Started',
    description: 'Build the toolchain, run a file, make a package, and set up your editor.'
  },
  {
    slug: 'tour',
    part: WELCOME,
    title: 'A Sable Tour',
    description: 'The whole language in one sitting: enough of every feature to start writing programs.'
  },

  // ------------------------------------------------------------------ guide
  {
    slug: 'the-basics',
    part: GUIDE,
    title: 'The Basics',
    description: 'Constants and variables, the built-in types, type inference, tuples, optionals and assertions.'
  },
  {
    slug: 'basic-operators',
    part: GUIDE,
    title: 'Basic Operators',
    description: 'Arithmetic, overflow and wrapping, comparison, logic, ranges, and how operators bind.'
  },
  {
    slug: 'strings-and-characters',
    part: GUIDE,
    title: 'Strings and Characters',
    description: 'String literals, interpolation and format specs, Unicode, indices and substrings.'
  },
  {
    slug: 'collections',
    part: GUIDE,
    title: 'Arrays and Collections',
    description: 'The array family, slices, ranges as places, dictionaries, and the library collections.'
  },
  {
    slug: 'control-flow',
    part: GUIDE,
    title: 'Control Flow',
    description: 'if and guard, loops, labels, defer and using, and switch.'
  },
  {
    slug: 'functions',
    part: GUIDE,
    title: 'Functions',
    description: 'Labels, defaults, variadics, inout and out parameters, overloading, generators and function types.'
  },
  {
    slug: 'closures',
    part: GUIDE,
    title: 'Closures',
    description: 'Closure syntax, trailing closures, captures and capture lists, escaping and autoclosures.'
  },
  {
    slug: 'structures-and-classes',
    part: GUIDE,
    title: 'Structures and Classes',
    description: 'Values and objects: record literals, memberwise initialisers, identity and inheritance.'
  },
  {
    slug: 'properties',
    part: GUIDE,
    title: 'Properties',
    description: 'Stored and computed properties, observers, field-backed accessors, lazy and static properties.'
  },
  {
    slug: 'methods-and-subscripts',
    part: GUIDE,
    title: 'Methods, Subscripts and Operators',
    description: 'Instance and static methods, mutating methods, subscripts, and overloading operators.'
  },
  {
    slug: 'initialization',
    part: GUIDE,
    title: 'Initialization and Deinitialization',
    description: 'Initialisers, delegation, required and convenience initialisers, failing safely, and deinit.'
  },
  {
    slug: 'enums-and-unions',
    part: GUIDE,
    title: 'Enums and Unions',
    description: 'Named integers and flag sets, tagged unions with payloads, and structural unions.'
  },
  {
    slug: 'pattern-matching',
    part: GUIDE,
    title: 'Pattern Matching',
    description: 'match as a statement and an expression, every pattern form, guards and exhaustiveness.'
  },
  {
    slug: 'optionals',
    part: GUIDE,
    title: 'Optionals',
    description: 'none, optional binding, chaining, defaults, force-unwrapping and narrowing.'
  },
  {
    slug: 'error-handling',
    part: GUIDE,
    title: 'Error Handling',
    description: 'Typed throws, try and its forms, do-catch, rethrows, throwing iteration and panics.'
  },
  {
    slug: 'protocols',
    part: GUIDE,
    title: 'Protocols',
    description: 'Requirements, associated types, default implementations, some and any, and composition.'
  },
  {
    slug: 'generics',
    part: GUIDE,
    title: 'Generics',
    description: 'Generic functions and types, constraints and where clauses, specialisation and variance.'
  },
  {
    slug: 'extensions',
    part: GUIDE,
    title: 'Extensions',
    description: 'Adding members and conformances, constrained extensions, and extending every array.'
  },
  {
    slug: 'types-at-run-time',
    part: GUIDE,
    title: 'Casting, Metatypes and Reflection',
    description: 'Casts and type tests, key paths, types as values, opening existentials, and reflection.'
  },
  {
    slug: 'concurrency',
    part: GUIDE,
    title: 'Concurrency',
    description: 'async and await, structured tasks, cancellation, actors, Sendable and threads.'
  },
  {
    slug: 'memory-and-ownership',
    part: GUIDE,
    title: 'Memory and Ownership',
    description: 'The three tiers, reference counting, move-only types, exclusivity, references and regions.'
  },
  {
    slug: 'inline-layout',
    part: GUIDE,
    title: 'Inline Layout',
    description: 'Contiguous pointer-free values, relative references, variant-sized unions and zero-copy bytes.'
  },
  {
    slug: 'compile-time',
    part: GUIDE,
    title: 'Compile-Time Evaluation',
    description: 'Constants, const functions, comptime blocks and conditional compilation.'
  },
  {
    slug: 'derivation-and-generators',
    part: GUIDE,
    title: 'Derivation and Source Generators',
    description: 'Conformances the compiler writes for you, and generators that write code as a package builds.'
  },
  {
    slug: 'modules-and-access-control',
    part: GUIDE,
    title: 'Modules and Access Control',
    description: 'Modules and imports, the four visibility levels, and who may subclass and override.'
  },
  {
    slug: 'unsafe-and-interop',
    part: GUIDE,
    title: 'Unsafe Code and C Interop',
    description: 'unsafe blocks and functions, raw memory, and calling C and being called from it.'
  },
  {
    slug: 'documentation-and-testing',
    part: GUIDE,
    title: 'Documentation and Testing',
    description: 'Doc comments with runnable examples, tests, benchmarks and fuzz targets.'
  },

  // ------------------------------------------------------------------ reference
  {
    slug: 'lexical-structure',
    part: REFERENCE,
    title: 'Lexical Structure',
    description: 'Source text, identifiers, the newline rule, keywords, literals, operators and directives.'
  },
  {
    slug: 'types',
    part: REFERENCE,
    title: 'Types',
    description: 'Every built-in type and every form of type syntax, and how types relate.'
  },
  {
    slug: 'expressions',
    part: REFERENCE,
    title: 'Expressions',
    description: 'Every kind of expression, operator precedence, literals and how the compiler reads braces.'
  },
  {
    slug: 'statements',
    part: REFERENCE,
    title: 'Statements',
    description: 'Every statement, its forms, and how control leaves a scope.'
  },
  {
    slug: 'declarations',
    part: REFERENCE,
    title: 'Declarations',
    description: 'Every declaration and every modifier that may be written on one.'
  },
  {
    slug: 'attributes',
    part: REFERENCE,
    title: 'Attributes',
    description: 'Every attribute the language knows, where it applies and what it does.'
  },
  {
    slug: 'patterns',
    part: REFERENCE,
    title: 'Patterns',
    description: 'Every pattern form, where patterns may be written, and how they bind.'
  },
  {
    slug: 'grammar',
    part: REFERENCE,
    title: 'Summary of the Grammar',
    description: "The language's formal grammar, in EBNF."
  }
];
