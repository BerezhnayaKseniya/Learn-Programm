"use strict";

window.QUIZ_DATA = {
  de: {
    mathe: {
      title: "Mathematik",
      description: "Kurze Aufgaben mit Formeln.",
      questions: [
        { prompt: "Vereinfache den Ausdruck: x^2 + x^2", answers: ["2x^2", "x^4", "x^8", "2x^4"], formula: "x^2 + x^2", mode: "formula" },
        { prompt: "Wie lautet die Ableitung von x^3?", answers: ["3x^2", "x^2", "3x", "x^4"], formula: "\\frac{d}{dx}x^3", mode: "formula" },
        { prompt: "Was ist die Lösung von 2x + 6 = 14?", answers: ["4", "3", "5", "6"], formula: "2x + 6 = 14", mode: "formula" },
        { prompt: "Vereinfache: x^2 \\cdot x^3", answers: ["x^5", "x^6", "2x^5", "x"], formula: "x^2 \\cdot x^3", mode: "formula" },
        { prompt: "Wie viel ist 7 \\cdot 8?", answers: ["56", "54", "48", "64"], formula: "7 \\cdot 8", mode: "formula" },
        { prompt: "Was ist die Ableitung von 5x?", answers: ["5", "x", "10x", "1"], formula: "\\frac{d}{dx}5x", mode: "formula" },
        { prompt: "Löse: 3x = 21", answers: ["7", "6", "9", "8"], formula: "3x = 21", mode: "formula" },
        { prompt: "Wie viel ist 12 + 15?", answers: ["27", "25", "26", "28"], formula: "12 + 15", mode: "formula" },
        { prompt: "Vereinfache: x + x + x", answers: ["3x", "x^3", "2x", "x"], formula: "x + x + x", mode: "formula" },
        { prompt: "Wie viel ist 9^2?", answers: ["81", "18", "72", "99"], formula: "9^2", mode: "formula" },
        { prompt: "Was ist \\sqrt{49}?", answers: ["7", "6", "8", "9"], formula: "\\sqrt{49}", mode: "formula" },
        { prompt: "Wie viel ist 100 : 4?", answers: ["25", "20", "40", "24"], formula: "\\frac{100}{4}", mode: "formula" }
      ]
    },
    web: {
      title: "Web",
      description: "Grundlagen der Webtechnologien.",
      questions: [
        { prompt: "Welches HTML-Tag erstellt einen Link?", answers: ["<a>", "<link>", "<p>", "<div>"], mode: "text" },
        { prompt: "Wofür steht CSS?", answers: ["Cascading Style Sheets", "Creative Style Syntax", "Computer Style Sheet", "Colorful Sheet System"], mode: "text" },
        { prompt: "Welche Methode wird oft für API-Daten genutzt?", answers: ["fetch()", "print()", "render()", "alert()"], mode: "text" },
        { prompt: "Welches Attribut nutzt man für ein Bild?", answers: ["src", "href", "alttext", "link"], mode: "text" },
        { prompt: "Welche Sprache beschreibt das Aussehen einer Website?", answers: ["CSS", "HTML", "SQL", "PHP"], mode: "text" },
        { prompt: "Womit startet ein JavaScript-Dateiblock meist?", answers: ["use strict", "import css", "render now", "begin code"], mode: "text" },
        { prompt: "Welches HTML-Tag ist semantisch für Navigation gedacht?", answers: ["<nav>", "<div>", "<span>", "<section>"], mode: "text" },
        { prompt: "Welche HTTP-Methode wird oft zum Lesen genutzt?", answers: ["GET", "PUSH", "READ", "OPEN"], mode: "text" },
        { prompt: "Was speichert Daten direkt im Browser?", answers: ["localStorage", "serviceWorker", "manifest", "viewport"], mode: "text" },
        { prompt: "Welche CSS-Technik eignet sich für zweidimensionale Layouts?", answers: ["Grid", "Float", "Inline", "Reset"], mode: "text" },
        { prompt: "Welches HTML-Tag ist die größte Überschrift?", answers: ["<h1>", "<h6>", "<header>", "<title>"], mode: "text" },
        { prompt: "Wofür steht PWA?", answers: ["Progressive Web App", "Private Web Access", "Public Web App", "Programmed Web Area"], mode: "text" }
      ]
    },
    notes: {
      title: "Noten",
      description: "Einfache Aufgaben mit Notenschrift.",
      questions: [
        { prompt: "Welche Note ist dargestellt?", answers: ["C", "D", "E", "F"], note: { clef: "treble", notes: ["C/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["E", "F", "D", "G"], note: { clef: "treble", notes: ["E/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["G", "F", "A", "E"], note: { clef: "treble", notes: ["G/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["D", "C", "E", "F"], note: { clef: "treble", notes: ["D/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["F", "E", "G", "D"], note: { clef: "treble", notes: ["F/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["A", "G", "B", "F"], note: { clef: "treble", notes: ["A/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["B", "A", "C", "G"], note: { clef: "treble", notes: ["B/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["C", "B", "D", "A"], note: { clef: "treble", notes: ["C/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["D", "C", "E", "B"], note: { clef: "treble", notes: ["D/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["E", "D", "F", "C"], note: { clef: "treble", notes: ["E/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["F", "E", "G", "D"], note: { clef: "treble", notes: ["F/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Welche Note ist dargestellt?", answers: ["G", "F", "A", "E"], note: { clef: "treble", notes: ["G/5"], time: "4/4" }, mode: "notes" }
      ]
    },
    chords: {
      title: "Akkorde",
      description: "Akkorde auf dem Notensystem erkennen.",
      questions: [
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["C-Dur", "G-Dur", "F-Dur", "a-Moll"], note: { clef: "treble", notes: ["C/4", "E/4", "G/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["F-Dur", "C-Dur", "G-Dur", "d-Moll"], note: { clef: "treble", notes: ["F/4", "A/4", "C/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["G-Dur", "D-Dur", "e-Moll", "C-Dur"], note: { clef: "treble", notes: ["G/4", "B/4", "D/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["a-Moll", "C-Dur", "E-Dur", "G-Dur"], note: { clef: "treble", notes: ["A/4", "C/5", "E/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["d-Moll", "F-Dur", "a-Moll", "C-Dur"], note: { clef: "treble", notes: ["D/4", "F/4", "A/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["e-Moll", "G-Dur", "h-Moll", "C-Dur"], note: { clef: "treble", notes: ["E/4", "G/4", "B/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["D-Dur", "G-Dur", "A-Dur", "h-Moll"], note: { clef: "treble", notes: ["D/4", "F#/4", "A/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["A-Dur", "D-Dur", "E-Dur", "a-Moll"], note: { clef: "treble", notes: ["A/4", "C#/5", "E/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["E-Dur", "A-Dur", "h-Moll", "e-Moll"], note: { clef: "treble", notes: ["E/4", "G#/4", "B/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["h-Moll", "D-Dur", "G-Dur", "e-Moll"], note: { clef: "treble", notes: ["B/4", "D/5", "F#/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["c-Moll", "C-Dur", "g-Moll", "f-Moll"], note: { clef: "treble", notes: ["C/4", "D#/4", "G/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Welcher Akkord ist dargestellt?", answers: ["g-Moll", "G-Dur", "d-Moll", "c-Moll"], note: { clef: "treble", notes: ["G/4", "A#/4", "D/5"], time: "4/4", stack: true }, mode: "notes" }
      ]
    },
    geography: {
      title: "Geografie",
      description: "Einfache Fragen zu Ländern, Städten und Kartenwissen.",
      questions: [
        { prompt: "Was ist die Hauptstadt von Deutschland?", answers: ["Berlin", "München", "Hamburg", "Köln"], mode: "text" },
        { prompt: "Welcher Kontinent ist der größte?", answers: ["Asien", "Europa", "Afrika", "Südamerika"], mode: "text" },
        { prompt: "Welches Land hat die Form eines Stiefels?", answers: ["Italien", "Spanien", "Griechenland", "Portugal"], mode: "text" },
        { prompt: "Durch welche Stadt fließt die Seine?", answers: ["Paris", "Lyon", "Brüssel", "Rom"], mode: "text" },
        { prompt: "Welches Gebirge liegt in Europa?", answers: ["Alpen", "Anden", "Himalaya", "Atlas"], mode: "text" },
        { prompt: "Welches Meer liegt zwischen Europa und Afrika?", answers: ["Mittelmeer", "Nordsee", "Ostsee", "Schwarzes Meer"], mode: "text" },
        { prompt: "Was ist die Hauptstadt von Kanada?", answers: ["Ottawa", "Toronto", "Vancouver", "Montreal"], mode: "text" },
        { prompt: "Welcher Fluss fließt durch Ägypten?", answers: ["Nil", "Donau", "Rhein", "Elbe"], mode: "text" },
        { prompt: "In welchem Land liegt Tokio?", answers: ["Japan", "China", "Südkorea", "Thailand"], mode: "text" },
        { prompt: "Welches Land grenzt an Deutschland?", answers: ["Österreich", "Spanien", "Portugal", "Norwegen"], mode: "text" },
        { prompt: "Welche Wüste liegt in Nordafrika?", answers: ["Sahara", "Gobi", "Kalahari", "Atacama"], mode: "text" },
        { prompt: "Welche Stadt ist für den Eiffelturm bekannt?", answers: ["Paris", "Madrid", "Wien", "Prag"], mode: "text" }
      ]
    }
  },
  en: {
    mathe: {
      title: "Mathematics",
      description: "Short exercises with formulas.",
      questions: [
        { prompt: "Simplify the expression: x^2 + x^2", answers: ["2x^2", "x^4", "x^8", "2x^4"], formula: "x^2 + x^2", mode: "formula" },
        { prompt: "What is the derivative of x^3?", answers: ["3x^2", "x^2", "3x", "x^4"], formula: "\\frac{d}{dx}x^3", mode: "formula" },
        { prompt: "What is the solution to 2x + 6 = 14?", answers: ["4", "3", "5", "6"], formula: "2x + 6 = 14", mode: "formula" },
        { prompt: "Simplify: x^2 \\cdot x^3", answers: ["x^5", "x^6", "2x^5", "x"], formula: "x^2 \\cdot x^3", mode: "formula" },
        { prompt: "What is 7 \\cdot 8?", answers: ["56", "54", "48", "64"], formula: "7 \\cdot 8", mode: "formula" },
        { prompt: "What is the derivative of 5x?", answers: ["5", "x", "10x", "1"], formula: "\\frac{d}{dx}5x", mode: "formula" },
        { prompt: "Solve: 3x = 21", answers: ["7", "6", "9", "8"], formula: "3x = 21", mode: "formula" },
        { prompt: "What is 12 + 15?", answers: ["27", "25", "26", "28"], formula: "12 + 15", mode: "formula" },
        { prompt: "Simplify: x + x + x", answers: ["3x", "x^3", "2x", "x"], formula: "x + x + x", mode: "formula" },
        { prompt: "What is 9^2?", answers: ["81", "18", "72", "99"], formula: "9^2", mode: "formula" },
        { prompt: "What is \\sqrt{49}?", answers: ["7", "6", "8", "9"], formula: "\\sqrt{49}", mode: "formula" },
        { prompt: "What is 100 / 4?", answers: ["25", "20", "40", "24"], formula: "\\frac{100}{4}", mode: "formula" }
      ]
    },
    web: {
      title: "Web",
      description: "Basics of web technologies.",
      questions: [
        { prompt: "Which HTML tag creates a link?", answers: ["<a>", "<link>", "<p>", "<div>"], mode: "text" },
        { prompt: "What does CSS stand for?", answers: ["Cascading Style Sheets", "Creative Style Syntax", "Computer Style Sheet", "Colorful Sheet System"], mode: "text" },
        { prompt: "Which method is often used for API data?", answers: ["fetch()", "print()", "render()", "alert()"], mode: "text" },
        { prompt: "Which attribute is used for an image source?", answers: ["src", "href", "alttext", "link"], mode: "text" },
        { prompt: "Which language styles a website?", answers: ["CSS", "HTML", "SQL", "PHP"], mode: "text" },
        { prompt: "What often appears at the top of a JavaScript file?", answers: ["use strict", "import css", "render now", "begin code"], mode: "text" },
        { prompt: "Which HTML tag is semantic for navigation?", answers: ["<nav>", "<div>", "<span>", "<section>"], mode: "text" },
        { prompt: "Which HTTP method is commonly used for reading data?", answers: ["GET", "PUSH", "READ", "OPEN"], mode: "text" },
        { prompt: "What stores data directly in the browser?", answers: ["localStorage", "serviceWorker", "manifest", "viewport"], mode: "text" },
        { prompt: "Which CSS technique is best for 2D layouts?", answers: ["Grid", "Float", "Inline", "Reset"], mode: "text" },
        { prompt: "Which HTML tag is the largest heading?", answers: ["<h1>", "<h6>", "<header>", "<title>"], mode: "text" },
        { prompt: "What does PWA stand for?", answers: ["Progressive Web App", "Private Web Access", "Public Web App", "Programmed Web Area"], mode: "text" }
      ]
    },
    notes: {
      title: "Music Notes",
      description: "Simple note reading exercises.",
      questions: [
        { prompt: "Which note is shown?", answers: ["C", "D", "E", "F"], note: { clef: "treble", notes: ["C/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["E", "F", "D", "G"], note: { clef: "treble", notes: ["E/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["G", "F", "A", "E"], note: { clef: "treble", notes: ["G/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["D", "C", "E", "F"], note: { clef: "treble", notes: ["D/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["F", "E", "G", "D"], note: { clef: "treble", notes: ["F/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["A", "G", "B", "F"], note: { clef: "treble", notes: ["A/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["B", "A", "C", "G"], note: { clef: "treble", notes: ["B/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["C", "B", "D", "A"], note: { clef: "treble", notes: ["C/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["D", "C", "E", "B"], note: { clef: "treble", notes: ["D/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["E", "D", "F", "C"], note: { clef: "treble", notes: ["E/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["F", "E", "G", "D"], note: { clef: "treble", notes: ["F/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Which note is shown?", answers: ["G", "F", "A", "E"], note: { clef: "treble", notes: ["G/5"], time: "4/4" }, mode: "notes" }
      ]
    },
    chords: {
      title: "Chords",
      description: "Recognize chords on the staff.",
      questions: [
        { prompt: "Which chord is shown?", answers: ["C major", "G major", "F major", "A minor"], note: { clef: "treble", notes: ["C/4", "E/4", "G/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["F major", "C major", "G major", "D minor"], note: { clef: "treble", notes: ["F/4", "A/4", "C/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["G major", "D major", "E minor", "C major"], note: { clef: "treble", notes: ["G/4", "B/4", "D/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["A minor", "C major", "E major", "G major"], note: { clef: "treble", notes: ["A/4", "C/5", "E/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["D minor", "F major", "A minor", "C major"], note: { clef: "treble", notes: ["D/4", "F/4", "A/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["E minor", "G major", "B minor", "C major"], note: { clef: "treble", notes: ["E/4", "G/4", "B/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["D major", "G major", "A major", "B minor"], note: { clef: "treble", notes: ["D/4", "F#/4", "A/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["A major", "D major", "E major", "A minor"], note: { clef: "treble", notes: ["A/4", "C#/5", "E/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["E major", "A major", "B minor", "E minor"], note: { clef: "treble", notes: ["E/4", "G#/4", "B/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["B minor", "D major", "G major", "E minor"], note: { clef: "treble", notes: ["B/4", "D/5", "F#/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["C minor", "C major", "G minor", "F minor"], note: { clef: "treble", notes: ["C/4", "D#/4", "G/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Which chord is shown?", answers: ["G minor", "G major", "D minor", "C minor"], note: { clef: "treble", notes: ["G/4", "A#/4", "D/5"], time: "4/4", stack: true }, mode: "notes" }
      ]
    },
    geography: {
      title: "Geography",
      description: "Simple questions about countries, cities and maps.",
      questions: [
        { prompt: "What is the capital of Germany?", answers: ["Berlin", "Munich", "Hamburg", "Cologne"], mode: "text" },
        { prompt: "Which continent is the largest?", answers: ["Asia", "Europe", "Africa", "South America"], mode: "text" },
        { prompt: "Which country is shaped like a boot?", answers: ["Italy", "Spain", "Greece", "Portugal"], mode: "text" },
        { prompt: "Through which city does the Seine flow?", answers: ["Paris", "Lyon", "Brussels", "Rome"], mode: "text" },
        { prompt: "Which mountain range is in Europe?", answers: ["The Alps", "The Andes", "The Himalayas", "The Atlas"], mode: "text" },
        { prompt: "Which sea lies between Europe and Africa?", answers: ["The Mediterranean Sea", "The North Sea", "The Baltic Sea", "The Black Sea"], mode: "text" },
        { prompt: "What is the capital of Canada?", answers: ["Ottawa", "Toronto", "Vancouver", "Montreal"], mode: "text" },
        { prompt: "Which river flows through Egypt?", answers: ["The Nile", "The Danube", "The Rhine", "The Elbe"], mode: "text" },
        { prompt: "In which country is Tokyo located?", answers: ["Japan", "China", "South Korea", "Thailand"], mode: "text" },
        { prompt: "Which country borders Germany?", answers: ["Austria", "Spain", "Portugal", "Norway"], mode: "text" },
        { prompt: "Which desert is in North Africa?", answers: ["The Sahara", "The Gobi", "The Kalahari", "The Atacama"], mode: "text" },
        { prompt: "Which city is known for the Eiffel Tower?", answers: ["Paris", "Madrid", "Vienna", "Prague"], mode: "text" }
      ]
    }
  },
  ru: {
    mathe: {
      title: "Математика",
      description: "Короткие задания с формулами.",
      questions: [
        { prompt: "Упрости выражение: x^2 + x^2", answers: ["2x^2", "x^4", "x^8", "2x^4"], formula: "x^2 + x^2", mode: "formula" },
        { prompt: "Чему равна производная x^3?", answers: ["3x^2", "x^2", "3x", "x^4"], formula: "\\frac{d}{dx}x^3", mode: "formula" },
        { prompt: "Чему равно x в 2x + 6 = 14?", answers: ["4", "3", "5", "6"], formula: "2x + 6 = 14", mode: "formula" },
        { prompt: "Упрости: x^2 \\cdot x^3", answers: ["x^5", "x^6", "2x^5", "x"], formula: "x^2 \\cdot x^3", mode: "formula" },
        { prompt: "Сколько будет 7 \\cdot 8?", answers: ["56", "54", "48", "64"], formula: "7 \\cdot 8", mode: "formula" },
        { prompt: "Чему равна производная 5x?", answers: ["5", "x", "10x", "1"], formula: "\\frac{d}{dx}5x", mode: "formula" },
        { prompt: "Реши: 3x = 21", answers: ["7", "6", "9", "8"], formula: "3x = 21", mode: "formula" },
        { prompt: "Сколько будет 12 + 15?", answers: ["27", "25", "26", "28"], formula: "12 + 15", mode: "formula" },
        { prompt: "Упрости: x + x + x", answers: ["3x", "x^3", "2x", "x"], formula: "x + x + x", mode: "formula" },
        { prompt: "Сколько будет 9^2?", answers: ["81", "18", "72", "99"], formula: "9^2", mode: "formula" },
        { prompt: "Чему равен \\sqrt{49}?", answers: ["7", "6", "8", "9"], formula: "\\sqrt{49}", mode: "formula" },
        { prompt: "Сколько будет 100 / 4?", answers: ["25", "20", "40", "24"], formula: "\\frac{100}{4}", mode: "formula" }
      ]
    },
    web: {
      title: "Веб",
      description: "База по веб-технологиям.",
      questions: [
        { prompt: "Какой HTML-тег создает ссылку?", answers: ["<a>", "<link>", "<p>", "<div>"], mode: "text" },
        { prompt: "Как расшифровывается CSS?", answers: ["Cascading Style Sheets", "Creative Style Syntax", "Computer Style Sheet", "Colorful Sheet System"], mode: "text" },
        { prompt: "Что обычно используют для загрузки данных API?", answers: ["fetch()", "print()", "render()", "alert()"], mode: "text" },
        { prompt: "Какой атрибут задает адрес изображения?", answers: ["src", "href", "alttext", "link"], mode: "text" },
        { prompt: "Какая технология отвечает за стили сайта?", answers: ["CSS", "HTML", "SQL", "PHP"], mode: "text" },
        { prompt: "Что часто ставят в начале JavaScript-файла?", answers: ["use strict", "import css", "render now", "begin code"], mode: "text" },
        { prompt: "Какой HTML-тег семантически отвечает за навигацию?", answers: ["<nav>", "<div>", "<span>", "<section>"], mode: "text" },
        { prompt: "Какой HTTP-метод обычно используют для чтения?", answers: ["GET", "PUSH", "READ", "OPEN"], mode: "text" },
        { prompt: "Что хранит данные прямо в браузере?", answers: ["localStorage", "serviceWorker", "manifest", "viewport"], mode: "text" },
        { prompt: "Что лучше подходит для двумерных CSS-раскладок?", answers: ["Grid", "Float", "Inline", "Reset"], mode: "text" },
        { prompt: "Какой HTML-тег задает самый крупный заголовок?", answers: ["<h1>", "<h6>", "<header>", "<title>"], mode: "text" },
        { prompt: "Как расшифровывается PWA?", answers: ["Progressive Web App", "Private Web Access", "Public Web App", "Programmed Web Area"], mode: "text" }
      ]
    },
    notes: {
      title: "Ноты",
      description: "Простые задания на чтение нот.",
      questions: [
        { prompt: "Какая нота показана?", answers: ["C", "D", "E", "F"], note: { clef: "treble", notes: ["C/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["E", "F", "D", "G"], note: { clef: "treble", notes: ["E/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["G", "F", "A", "E"], note: { clef: "treble", notes: ["G/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["D", "C", "E", "F"], note: { clef: "treble", notes: ["D/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["F", "E", "G", "D"], note: { clef: "treble", notes: ["F/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["A", "G", "B", "F"], note: { clef: "treble", notes: ["A/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["B", "A", "C", "G"], note: { clef: "treble", notes: ["B/4"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["C", "B", "D", "A"], note: { clef: "treble", notes: ["C/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["D", "C", "E", "B"], note: { clef: "treble", notes: ["D/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["E", "D", "F", "C"], note: { clef: "treble", notes: ["E/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["F", "E", "G", "D"], note: { clef: "treble", notes: ["F/5"], time: "4/4" }, mode: "notes" },
        { prompt: "Какая нота показана?", answers: ["G", "F", "A", "E"], note: { clef: "treble", notes: ["G/5"], time: "4/4" }, mode: "notes" }
      ]
    },
    chords: {
      title: "Аккорды",
      description: "Распознавание аккордов на нотном стане.",
      questions: [
        { prompt: "Какой аккорд показан?", answers: ["C-dur", "G-dur", "F-dur", "a-moll"], note: { clef: "treble", notes: ["C/4", "E/4", "G/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["F-dur", "C-dur", "G-dur", "d-moll"], note: { clef: "treble", notes: ["F/4", "A/4", "C/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["G-dur", "D-dur", "e-moll", "C-dur"], note: { clef: "treble", notes: ["G/4", "B/4", "D/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["a-moll", "C-dur", "E-dur", "G-dur"], note: { clef: "treble", notes: ["A/4", "C/5", "E/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["d-moll", "F-dur", "a-moll", "C-dur"], note: { clef: "treble", notes: ["D/4", "F/4", "A/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["e-moll", "G-dur", "h-moll", "C-dur"], note: { clef: "treble", notes: ["E/4", "G/4", "B/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["D-dur", "G-dur", "A-dur", "h-moll"], note: { clef: "treble", notes: ["D/4", "F#/4", "A/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["A-dur", "D-dur", "E-dur", "a-moll"], note: { clef: "treble", notes: ["A/4", "C#/5", "E/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["E-dur", "A-dur", "h-moll", "e-moll"], note: { clef: "treble", notes: ["E/4", "G#/4", "B/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["h-moll", "D-dur", "G-dur", "e-moll"], note: { clef: "treble", notes: ["B/4", "D/5", "F#/5"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["c-moll", "C-dur", "g-moll", "f-moll"], note: { clef: "treble", notes: ["C/4", "D#/4", "G/4"], time: "4/4", stack: true }, mode: "notes" },
        { prompt: "Какой аккорд показан?", answers: ["g-moll", "G-dur", "d-moll", "c-moll"], note: { clef: "treble", notes: ["G/4", "A#/4", "D/5"], time: "4/4", stack: true }, mode: "notes" }
      ]
    },
    geography: {
      title: "География",
      description: "Простые вопросы о странах, столицах и картах.",
      questions: [
        { prompt: "Какая столица Германии?", answers: ["Берлин", "Мюнхен", "Гамбург", "Кёльн"], mode: "text" },
        { prompt: "Какой континент самый большой?", answers: ["Азия", "Европа", "Африка", "Южная Америка"], mode: "text" },
        { prompt: "Какая страна похожа по форме на сапог?", answers: ["Италия", "Испания", "Греция", "Португалия"], mode: "text" },
        { prompt: "Через какой город протекает Сена?", answers: ["Париж", "Лион", "Брюссель", "Рим"], mode: "text" },
        { prompt: "Какие горы находятся в Европе?", answers: ["Альпы", "Анды", "Гималаи", "Атлас"], mode: "text" },
        { prompt: "Какое море находится между Европой и Африкой?", answers: ["Средиземное море", "Северное море", "Балтийское море", "Чёрное море"], mode: "text" },
        { prompt: "Какая столица Канады?", answers: ["Оттава", "Торонто", "Ванкувер", "Монреаль"], mode: "text" },
        { prompt: "Какая река протекает через Египет?", answers: ["Нил", "Дунай", "Рейн", "Эльба"], mode: "text" },
        { prompt: "В какой стране находится Токио?", answers: ["Япония", "Китай", "Южная Корея", "Таиланд"], mode: "text" },
        { prompt: "Какая страна граничит с Германией?", answers: ["Австрия", "Испания", "Португалия", "Норвегия"], mode: "text" },
        { prompt: "Какая пустыня находится в Северной Африке?", answers: ["Сахара", "Гоби", "Калахари", "Атакама"], mode: "text" },
        { prompt: "Какой город известен Эйфелевой башней?", answers: ["Париж", "Мадрид", "Вена", "Прага"], mode: "text" }
      ]
    }
  }
};

