/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';
/* Muskel-Lexikon (v479, User-Wunsch 2026-12-07): jeder Muskel mit allen Funktionen in Alltagssprache, Lage, Hinweisen fürs Training
   und passenden Übungen. Eingeklappte Liste nach Körperregion und eine Figur (vorne/hinten), deren Muskeln man antippen kann.
   Tief liegende Muskeln (v leer) haben keine eigene Fläche: c = der Muskel darüber; beim Antippen von dessen Fläche stehen sie unter
   „Darunter liegt“. Zeichnung wie die Muskelkarte (musclemap.js): rechte Körperhälfte, links gespiegelt, Frauenkörper umgeformt.
   Erzeugt mit build_mus.py (Inhalt mus_data.py, Flächen mxshapes.js im Arbeitsordner). */
const MUS_REGIONS = [["hals", "Hals und Nacken"], ["schulter", "Schulter"], ["brust", "Brust"], ["ruecken", "Rücken"], ["oberarm", "Oberarm"], ["unterarm", "Unterarm"], ["rumpf", "Bauch und Rumpf"], ["huefte", "Hüfte und Gesäß"], ["oberschenkel", "Oberschenkel"], ["unterschenkel", "Unterschenkel und Fuß"]];
const MUS_LEX = [
  {"id": "kopfwender", "r": "hals", "n": "Kopfwender", "l": "Musculus sternocleidomastoideus", "v": "f", "c": "", "w": "Zieht auf jeder Seite des Halses vom Knochen hinter dem Ohr schräg nach vorn unten zum Brustbein und zum Schlüsselbein.", "f": ["Dreht den Kopf zur anderen Seite: Der rechte Kopfwender dreht das Gesicht nach links.", "Neigt den Kopf zur eigenen Seite, das Ohr kommt Richtung Schulter.", "Beide zusammen ziehen den Kopf nach vorn, das Kinn kommt Richtung Brust.", "Beide zusammen schieben das Kinn nach vorn, wenn der Kopf schon leicht in den Nacken gelegt ist.", "Hilft beim tiefen Einatmen, indem er Brustbein und Schlüsselbein anhebt."], "t": ["Bei Crunches und Sit-ups arbeitet er mit. Zieht es im Hals, halte den Kopf locker und schau leicht schräg nach oben, statt das Kinn auf die Brust zu ziehen.", "Ein langer Nacken mit leicht zurückgenommenem Kinn entlastet ihn bei schweren Übungen."], "x": []},
  {"id": "splenius", "r": "hals", "n": "Riemenmuskel des Nackens", "l": "Musculus splenius capitis et cervicis", "v": "", "c": "trapez_oben", "w": "Liegt im Nacken unter dem oberen Trapezmuskel und zieht von der Hals- und oberen Brustwirbelsäule schräg nach oben zum Hinterkopf.", "f": ["Streckt den Kopf nach hinten.", "Dreht und neigt den Kopf zur eigenen Seite.", "Hält den Kopf, wenn du nach vorn geneigt stehst oder sitzt, z. B. beim vorgebeugten Rudern."], "t": ["Bei vorgebeugten Übungen den Kopf in Verlängerung der Wirbelsäule halten und nicht in den Nacken legen.", "Schweres Kreuzheben und Rudern fordern ihn als Haltemuskel mit."], "x": []},
  {"id": "levator", "r": "hals", "n": "Schulterblattheber", "l": "Musculus levator scapulae", "v": "", "c": "trapez_oben", "w": "Liegt seitlich im Nacken unter dem oberen Trapezmuskel und zieht von den oberen Halswirbeln zur oberen inneren Ecke des Schulterblatts.", "f": ["Hebt das Schulterblatt an, wie der obere Trapezmuskel.", "Dreht das Schulterblatt so, dass die Schulter nach unten kippt.", "Neigt und dreht den Hals zur eigenen Seite."], "t": ["Verspannt sich oft bei Stress und langem Sitzen. Lockere Schultern beim Training und in den Pausen helfen.", "Bei Shrugs arbeitet er mit. Die Schultern dabei gerade nach oben ziehen, nicht nach vorn."], "x": ["Shrugs Kurzhantel"]},
  {"id": "delta_vorne", "r": "schulter", "n": "Deltamuskel vorne", "l": "Musculus deltoideus, Pars clavicularis", "v": "f", "c": "", "w": "Liegt vorn auf der Schulter und zieht vom Schlüsselbein zur Außenseite des Oberarms.", "f": ["Hebt den Arm nach vorn.", "Drückt den Arm über den Kopf, zusammen mit dem seitlichen Teil.", "Dreht den Oberarm nach innen.", "Führt den Arm vor dem Körper zur Mitte, zusammen mit dem Brustmuskel."], "t": ["Bei allen Drückübungen ist er dabei, beim Schulterdrücken und beim Schrägbankdrücken besonders stark.", "Frontheben trainiert ihn gezielt. Meist bekommt er durch die Drückübungen aber schon genug ab."], "x": ["Schulterdrücken Langhantel stehend (Military Press)", "Schulterdrücken Kurzhantel sitzend", "Frontheben Kurzhantel", "Bankdrücken Schrägbank (Kurzhantel)"]},
  {"id": "delta_seite", "r": "schulter", "n": "Deltamuskel seitlich", "l": "Musculus deltoideus, Pars acromialis", "v": "fb", "c": "", "w": "Liegt außen auf der Schulter und zieht von der Schulterhöhe zur Außenseite des Oberarms. Er macht die Schultern breit.", "f": ["Hebt den Arm seitlich vom Körper weg.", "Hilft, den Arm über den Kopf zu drücken.", "Hält den Arm in der Höhe, wenn du ihn seitlich abgespreizt hältst."], "t": ["Beim Seitheben führen die Ellbogen. Sie bleiben leicht über den Händen, die Hände ziehen nicht nach oben.", "Nur bis etwa Schulterhöhe heben und die Schultern unten lassen, sonst übernimmt der obere Trapezmuskel.", "Leichtes Gewicht, sauber und langsam bewegt, bringt hier mehr als schweres Schwingen."], "x": ["Seitheben Kurzhantel", "Seitheben Kabelzug", "Seitheben Maschine", "Schulterdrücken Kurzhantel sitzend"]},
  {"id": "delta_hinten", "r": "schulter", "n": "Deltamuskel hinten", "l": "Musculus deltoideus, Pars spinalis", "v": "b", "c": "", "w": "Liegt hinten auf der Schulter und zieht vom Schulterblatt zur Außenseite des Oberarms.", "f": ["Zieht den Arm nach hinten, z. B. beim Rudern.", "Führt den Arm waagerecht nach hinten außen, z. B. beim Auseinanderziehen eines Bandes vor der Brust.", "Dreht den Oberarm nach außen.", "Ist der Gegenspieler der vorderen Schulter und hilft so bei einer aufrechten Haltung."], "t": ["Bei Reverse Flys die Arme weit nach außen führen, nicht nach hinten ziehen. Die Schulterblätter bleiben fast ruhig.", "Bei Face Pulls die Hände neben den Kopf ziehen und am Ende die Daumen nach hinten drehen."], "x": ["Reverse Butterfly Maschine", "Reverse Butterfly Kabelzug", "Face Pulls", "Vorgebeugtes Seitheben (Kurzhantel)", "Band Pull-Aparts"]},
  {"id": "supraspinatus", "r": "schulter", "n": "Obergrätenmuskel", "l": "Musculus supraspinatus", "v": "", "c": "trapez_oben", "w": "Liegt oben auf dem Schulterblatt unter dem Trapezmuskel und zieht unter der Schulterhöhe hindurch zum Oberarmkopf. Er gehört zur Rotatorenmanschette.", "f": ["Startet das seitliche Armheben in den ersten Graden, danach übernimmt vor allem der Deltamuskel.", "Zieht den Oberarmkopf in die Gelenkpfanne und hält ihn dort, damit er beim Armheben nicht nach oben rutscht.", "Hilft leicht beim Drehen des Arms nach außen."], "t": ["Seitheben mit leicht nach vorn geführten Armen und leicht nach oben zeigenden Daumen schont ihn.", "Zieht es vorn oben an der Schulter beim Armheben, Gewicht und Bewegungsweg verringern. Bleibt der Schmerz, lass ihn ärztlich abklären."], "x": ["Seitheben Kurzhantel", "Y-Raises"]},
  {"id": "infraspinatus", "r": "schulter", "n": "Untergrätenmuskel", "l": "Musculus infraspinatus", "v": "b", "c": "", "w": "Liegt hinten auf dem Schulterblatt unterhalb der Schulterblattgräte und zieht zum Oberarmkopf. Er gehört zur Rotatorenmanschette.", "f": ["Dreht den Oberarm nach außen.", "Hält den Oberarmkopf in der Pfanne, vor allem beim Drücken und bei Übungen über Kopf.", "Hilft, den Arm nach hinten außen zu führen."], "t": ["Außenrotation am Kabel oder mit Band: Ellbogen am Körper, Unterarm nach außen drehen und langsam zurück.", "Face Pulls mit Drehung am Ende trainieren ihn mit."], "x": ["Face Pulls", "Face Pulls Band (Türanker)", "Y-T-W-Raises (Bauchlage)"]},
  {"id": "teres_minor", "r": "schulter", "n": "Kleiner Rundmuskel", "l": "Musculus teres minor", "v": "", "c": "infraspinatus", "w": "Liegt direkt unter dem Untergrätenmuskel am äußeren Rand des Schulterblatts. Er gehört zur Rotatorenmanschette.", "f": ["Dreht den Oberarm nach außen, zusammen mit dem Untergrätenmuskel.", "Hält den Oberarmkopf in der Pfanne.", "Hilft, den Arm an den Körper heranzuziehen."], "t": ["Wird mit denselben Übungen trainiert wie der Untergrätenmuskel."], "x": ["Face Pulls"]},
  {"id": "subscapularis", "r": "schulter", "n": "Unterschulterblattmuskel", "l": "Musculus subscapularis", "v": "", "c": "serratus", "w": "Liegt verborgen auf der Innenseite des Schulterblatts, zwischen Schulterblatt und Brustkorb, und zieht vorn zum Oberarmkopf. Er ist der kräftigste Muskel der Rotatorenmanschette.", "f": ["Dreht den Oberarm nach innen.", "Hält den Oberarmkopf von vorn in der Pfanne, wichtig beim Bankdrücken und bei Dips.", "Hilft, den Arm an den Körper heranzuziehen."], "t": ["Innenrotation am Kabel: Ellbogen am Körper, Unterarm zum Bauch drehen.", "Beim Bankdrücken die Schulterblätter leicht zurück und nach unten ansetzen, das gibt ihm eine stabile Basis."], "x": []},
  {"id": "teres_major", "r": "schulter", "n": "Großer Rundmuskel", "l": "Musculus teres major", "v": "b", "c": "", "w": "Zieht vom unteren äußeren Rand des Schulterblatts zur Vorderseite des Oberarms. Er arbeitet fast immer zusammen mit dem breiten Rückenmuskel.", "f": ["Zieht den erhobenen Arm nach unten an den Körper, z. B. bei Klimmzügen.", "Zieht den Arm nach hinten, z. B. beim Rudern.", "Dreht den Oberarm nach innen."], "t": ["Arbeitet bei allen Zugübungen zusammen mit dem breiten Rückenmuskel.", "Bei Latziehen und Überzügen den Arm aus der Schulter heraus nach unten führen, nicht nur die Ellbogen beugen."], "x": ["Latziehen breit", "Klimmzüge", "Überzüge Kabelzug (Straight-Arm Pulldown)", "Rudern Kabelzug sitzend"]},
  {"id": "brust", "r": "brust", "n": "Großer Brustmuskel", "l": "Musculus pectoralis major", "v": "f", "c": "", "w": "Liegt fächerförmig auf der Brust. Der obere Teil kommt vom Schlüsselbein, der mittlere und untere Teil vom Brustbein und den Rippen. Alle Teile ziehen zum Oberarm.", "f": ["Führt den Arm vor dem Körper zur Mitte.", "Drückt den Arm nach vorn vom Körper weg.", "Dreht den Oberarm nach innen.", "Der obere Teil hebt den Arm schräg nach vorn oben, deshalb trifft ihn Schrägbankdrücken stärker.", "Der untere Teil zieht den erhobenen Arm nach vorn unten, z. B. bei Dips.", "Hilft beim tiefen Einatmen, wenn die Arme festgehalten werden."], "t": ["Die Schulterblätter leicht zurück und nach unten ansetzen. Beim Drücken dürfen sie leicht mit nach vorn wandern, nur nicht die Schultern hochziehen. So arbeitet die Brust und nicht vor allem die vordere Schulter.", "Bei Fliegenden und Butterfly die Arme in einem großen Bogen zusammenführen, als würdest du einen Baum umarmen.", "Unten eine gute Dehnung zulassen, ohne die Schultern nach vorn zu rollen."], "x": ["Bankdrücken Flachbank (Langhantel)", "Bankdrücken Schrägbank (Kurzhantel)", "Butterfly Maschine", "Fliegende Kabelzug", "Dips (Brust)", "Liegestütze"]},
  {"id": "brust_klein", "r": "brust", "n": "Kleiner Brustmuskel", "l": "Musculus pectoralis minor", "v": "", "c": "brust", "w": "Liegt unter dem großen Brustmuskel und zieht von den Rippen zu einem kleinen Knochenvorsprung vorn am Schulterblatt.", "f": ["Zieht das Schulterblatt nach vorn unten, z. B. beim Abstützen auf den Holmen bei Dips.", "Hebt beim tiefen Einatmen die Rippen an.", "Ist er dauerhaft verkürzt, rollen die Schultern nach vorn."], "t": ["Bei Dips und beim Stütz hilft er, den Körper zu halten.", "Wer viel sitzt, profitiert von Dehnübungen für die Brust und von Übungen für den oberen Rücken."], "x": []},
  {"id": "serratus", "r": "brust", "n": "Vorderer Sägemuskel", "l": "Musculus serratus anterior", "v": "f", "c": "", "w": "Liegt seitlich am Brustkorb unter der Achsel. Er setzt mit sägezahnartigen Zacken an den Rippen an und zieht unter dem Schulterblatt nach hinten zu dessen Innenrand.", "f": ["Schiebt das Schulterblatt nach vorn um den Brustkorb, z. B. am Ende eines Liegestützes.", "Dreht das Schulterblatt beim Armheben nach oben. Ohne ihn käme der Arm nicht über den Kopf.", "Hält das Schulterblatt flach am Brustkorb. Fehlt die Kraft, steht der Innenrand des Schulterblatts ab."], "t": ["Am Ende eines Liegestützes den Boden noch etwas weiter wegdrücken, sodass sich der obere Rücken leicht rundet.", "Beim Schulterdrücken die Arme oben ganz lang machen."], "x": []},
  {"id": "trapez_oben", "r": "ruecken", "n": "Trapezmuskel oben", "l": "Musculus trapezius, Pars descendens", "v": "fb", "c": "", "w": "Zieht vom Hinterkopf und der Halswirbelsäule seitlich zum Schlüsselbein und zur Schulterhöhe. Er formt die Linie zwischen Hals und Schulter.", "f": ["Zieht die Schultern nach oben.", "Dreht das Schulterblatt beim Armheben mit nach oben, damit der Arm über den Kopf kommt.", "Neigt den Kopf zur eigenen Seite und dreht ihn leicht zur anderen Seite.", "Hält die Schultern beim Tragen schwerer Lasten, damit die Arme nicht nach unten gezogen werden."], "t": ["Bei Shrugs die Schultern gerade nach oben Richtung Ohren ziehen, ohne sie zu kreisen.", "Beim Seitheben und Schulterdrücken sollen die Schultern nicht mit hochkommen, sonst arbeitet vor allem er.", "Beim Farmer's Walk hält er die Schultern stabil."], "x": ["Shrugs Langhantel", "Shrugs Kurzhantel", "Farmer's Walk", "Aufrechtes Rudern Langhantel"]},
  {"id": "trapez_mitte", "r": "ruecken", "n": "Trapezmuskel Mitte", "l": "Musculus trapezius, Pars transversa", "v": "b", "c": "", "w": "Liegt quer zwischen Wirbelsäule und Schulterblättern, auf Höhe der oberen Brustwirbel.", "f": ["Zieht die Schulterblätter zur Wirbelsäule hin zusammen.", "Hält die Schulterblätter beim Ziehen und Rudern hinten, damit die Schultern nicht nach vorn rollen.", "Sorgt für eine aufrechte Haltung im oberen Rücken."], "t": ["Beim Rudern am Ende die Schulterblätter zusammenführen, als wolltest du einen Stift zwischen ihnen einklemmen.", "Breites Rudern mit weit nach außen geführten Ellbogen trifft ihn besonders gut.", "Face Pulls und Reverse Flys fordern ihn mit."], "x": ["Rudern Maschine breit", "Rudern Kabelzug breit", "Face Pulls", "Reverse Butterfly Maschine"]},
  {"id": "trapez_unten", "r": "ruecken", "n": "Trapezmuskel unten", "l": "Musculus trapezius, Pars ascendens", "v": "b", "c": "", "w": "Zieht wie ein V von den mittleren und unteren Brustwirbeln schräg nach oben zum Schulterblatt.", "f": ["Zieht die Schulterblätter nach unten, weg von den Ohren.", "Dreht die Schulterblätter beim Armheben mit nach oben, zusammen mit dem oberen Trapezmuskel und dem Sägemuskel. Das gibt dem Arm über Kopf Platz.", "Hält die Schulterblätter bei allen Übungen über Kopf stabil."], "t": ["Bei Klimmzügen und Latziehen zuerst die Schulterblätter nach unten ziehen, dann die Arme beugen.", "Y-Raises trainieren ihn gezielt: Daumen nach oben, Arme schräg nach vorn oben, Schultern unten lassen."], "x": ["Y-Raises", "Y-T-W-Raises (Bauchlage)", "Schulterblatt-Klimmzüge (Scapula Pulls)", "Latziehen breit"]},
  {"id": "rhomboiden", "r": "ruecken", "n": "Rautenmuskeln", "l": "Musculi rhomboidei", "v": "", "c": "trapez_mitte", "w": "Liegen unter dem mittleren Trapezmuskel zwischen der Wirbelsäule und dem inneren Rand der Schulterblätter.", "f": ["Ziehen die Schulterblätter zur Wirbelsäule und etwas nach oben.", "Drehen die Schulterblätter beim Senken des Arms zurück, z. B. am Ende eines Klimmzugs.", "Halten das Schulterblatt flach am Brustkorb, zusammen mit dem Sägemuskel."], "t": ["Rudern mit engem Griff und bewusstem Zusammenziehen der Schulterblätter trifft sie gut.", "Am Ende jeder Ruderbewegung kurz halten, die Brust bleibt dabei aufrecht."], "x": ["Rudern Kabelzug sitzend", "Rudern Maschine", "Face Pulls"]},
  {"id": "lat", "r": "ruecken", "n": "Breiter Rückenmuskel", "l": "Musculus latissimus dorsi", "v": "b", "c": "", "w": "Der größte Muskel des Rückens. Er zieht vom unteren Rücken, dem Becken und den unteren Rippen fächerförmig zur Vorderseite des Oberarms und formt das V des Oberkörpers.", "f": ["Zieht den erhobenen Arm nach unten an den Körper, z. B. beim Hochziehen an einer Stange.", "Zieht den Arm nach hinten, z. B. beim Rudern.", "Dreht den Oberarm nach innen.", "Spannt den Rumpf beim Heben schwerer Lasten an und stützt so die Lendenwirbelsäule.", "Hilft beim kräftigen Ausatmen und beim Husten."], "t": ["Beim Ziehen an die Ellbogen denken, nicht an die Hände. Die Ellbogen ziehen Richtung Hüfte.", "Oben eine volle Dehnung zulassen, die Schulterblätter gehen dabei mit nach oben.", "Beim Kreuzheben die Stange nah am Körper halten, als wolltest du sie gegen die Beine drücken. Das spannt ihn an."], "x": ["Latziehen breit", "Klimmzüge", "Rudern Kabelzug eng (V-Griff)", "Rudern Kurzhantel einarmig", "Überzüge Kabelzug (Straight-Arm Pulldown)"]},
  {"id": "rueckenstrecker", "r": "ruecken", "n": "Rückenstrecker", "l": "Musculus erector spinae", "v": "b", "c": "", "w": "Zwei kräftige Muskelstränge links und rechts der Wirbelsäule, vom Becken bis zum Hinterkopf. Im unteren Rücken sind sie am dicksten.", "f": ["Streckt den Rücken.", "Hält den Rücken gerade, wenn du dich nach vorn neigst oder etwas Schweres trägst.", "Neigt den Oberkörper zur Seite, wenn nur eine Seite arbeitet.", "Bremst das Vorbeugen ab, damit du nicht nach vorn fällst."], "t": ["Bei Kreuzheben und Kniebeugen soll er den Rücken stabil halten, nicht bewegen. Der Rücken bleibt die ganze Zeit gleich gerade.", "Bei Hyperextensions oben nur bis zur geraden Linie kommen, nicht ins Hohlkreuz."], "x": ["Hyperextensions (Rückenstrecker)", "Kreuzheben", "Good Mornings", "Rückenstrecker Maschine"]},
  {"id": "multifidus", "r": "ruecken", "n": "Tiefe Rückenmuskeln", "l": "Musculus multifidus und Musculi rotatores", "v": "", "c": "rueckenstrecker", "w": "Viele kleine Muskeln direkt an der Wirbelsäule, unter dem Rückenstrecker. Sie verbinden jeweils nur wenige Wirbel miteinander.", "f": ["Stabilisieren jeden einzelnen Wirbel, schon bevor du eine Bewegung beginnst.", "Strecken und drehen die Wirbelsäule in kleinen Schritten.", "Lassen sich mit ruhigen Rumpfübungen gezielt kräftigen."], "t": ["Übungen mit ruhigem Rumpf trainieren sie, z. B. Dead Bug oder Vierfüßlerstand mit gestrecktem Arm und Bein: Arme und Beine arbeiten, der Rücken bleibt still."], "x": ["Dead Bug", "Superman (Bauchlage)"]},
  {"id": "ql", "r": "ruecken", "n": "Quadratischer Lendenmuskel", "l": "Musculus quadratus lumborum", "v": "", "c": "rueckenstrecker", "w": "Liegt tief im unteren Rücken seitlich der Lendenwirbelsäule, zwischen unterster Rippe und Beckenkamm.", "f": ["Neigt den Oberkörper zur Seite.", "Zieht das Becken auf einer Seite nach oben.", "Hält den Rumpf gerade, wenn du auf einer Seite etwas Schweres trägst.", "Hält beim Einatmen die unterste Rippe fest."], "t": ["Einseitiges Tragen, z. B. eine Kurzhantel nur in einer Hand, und der Seitstütz fordern ihn stark.", "Beim Seitstütz das Becken oben halten, der Körper bildet eine gerade Linie."], "x": ["Seitstütz", "Farmer's Walk"]},
  {"id": "bizeps", "r": "oberarm", "n": "Bizeps", "l": "Musculus biceps brachii", "v": "f", "c": "", "w": "Liegt vorn am Oberarm. Er hat zwei Köpfe, die oben am Schulterblatt beginnen, und setzt unten an der Speiche im Unterarm an.", "f": ["Beugt den Arm im Ellbogen, die Hand kommt zur Schulter.", "Dreht den Unterarm nach außen, sodass die Handfläche nach oben zeigt.", "Hebt den Arm etwas nach vorn, weil er über das Schultergelenk zieht.", "Hilft, den Oberarmkopf in der Schulter zu halten."], "t": ["Bei Curls die Handfläche nach oben drehen. Oben darf der kleine Finger leicht nach außen kommen, das nutzt die Drehfunktion.", "Die Ellbogen bleiben neben dem Körper und schwingen nicht nach vorn.", "Curls hinter dem Körper (Bayesian) oder auf der Schrägbank dehnen den langen Kopf stärker."], "x": ["Bizepscurls Kurzhantel", "Bizepscurls SZ-Stange", "Bizepscurls Kurzhantel Schrägbank", "Bizepscurls Kabelzug hinter dem Körper (Bayesian)", "Konzentrationscurls"]},
  {"id": "brachialis", "r": "oberarm", "n": "Oberarmmuskel", "l": "Musculus brachialis", "v": "", "c": "bizeps", "w": "Liegt unter dem Bizeps vorn am Oberarm und setzt an der Elle im Unterarm an.", "f": ["Beugt den Arm im Ellbogen, egal wie der Unterarm gedreht ist. Er ist der eigentliche Arbeitsmuskel beim Armbeugen.", "Dreht den Unterarm nicht. Deshalb arbeitet er auch bei Hammercurls und Reverse Curls voll mit."], "t": ["Hammercurls und Reverse Curls mit dem Handrücken nach oben treffen ihn besonders, weil der Bizeps dann schwächer zieht.", "Ein kräftiger Oberarmmuskel schiebt den Bizeps nach oben und macht den Oberarm dicker."], "x": ["Hammercurls Kurzhantel", "Reverse Curls", "Hammercurls Kabelzug (Seil)"]},
  {"id": "trizeps", "r": "oberarm", "n": "Trizeps", "l": "Musculus triceps brachii", "v": "b", "c": "", "w": "Liegt hinten am Oberarm und macht etwa zwei Drittel seines Umfangs aus. Er hat drei Köpfe: Der lange Kopf beginnt am Schulterblatt, der seitliche und der innere am Oberarm. Unten setzen alle am Ellbogen an.", "f": ["Streckt den Arm im Ellbogen.", "Der lange Kopf zieht zusätzlich den Arm nach hinten und an den Körper heran.", "Hält den Ellbogen beim Abstützen und Drücken stabil."], "t": ["Übungen mit den Armen über dem Kopf dehnen den langen Kopf und trainieren ihn besonders.", "Beim Trizepsdrücken die Ellbogen ruhig neben dem Körper halten, nur der Unterarm bewegt sich.", "Unten den Arm ganz strecken und kurz anspannen."], "x": ["Trizepsdrücken Kabelzug (Seil)", "Trizepsdrücken über Kopf Kabelzug", "Stirndrücken SZ-Stange (French Press)", "Dips (Trizeps)", "Bankdrücken enger Griff"]},
  {"id": "brachioradialis", "r": "unterarm", "n": "Oberarmspeichenmuskel", "l": "Musculus brachioradialis", "v": "f", "c": "", "w": "Liegt auf der Daumenseite des Unterarms, vom Oberarm kurz über dem Ellbogen bis zum Handgelenk.", "f": ["Beugt den Ellbogen, am stärksten mit dem Daumen nach oben.", "Bringt den Unterarm in die Mittelstellung mit dem Daumen nach oben, egal ob er vorher nach innen oder außen gedreht war."], "t": ["Hammercurls und Reverse Curls trainieren ihn stark.", "Er ist der Muskel, der beim Hammercurl oben außen am Unterarm deutlich hervortritt."], "x": ["Hammercurls Kurzhantel", "Reverse Curls"]},
  {"id": "unterarmbeuger", "r": "unterarm", "n": "Unterarmbeuger", "l": "Musculi flexores des Unterarms, Pronatoren", "v": "f", "c": "", "w": "Eine Gruppe von Muskeln auf der Innenseite des Unterarms, der Seite der Handfläche. Sie beginnen am inneren Knochenvorsprung des Ellbogens und ziehen zu Handgelenk und Fingern.", "f": ["Beugen das Handgelenk, die Handfläche kommt zum Unterarm.", "Beugen die Finger und sorgen so für Faust und Griff, z. B. beim Halten einer Hantel oder einer Klimmzugstange.", "Drehen den Unterarm nach innen, sodass die Handfläche nach unten zeigt. Das machen eigene kleine Muskeln in dieser Gruppe, die Pronatoren.", "Kippen die Hand zur Daumenseite oder zur Kleinfingerseite."], "t": ["Bei allen Zug- und Halteübungen arbeiten sie mit: Kreuzheben, Rudern, Klimmzüge, Farmer's Walk.", "Handgelenkcurls trainieren sie gezielt, langsam und mit voller Bewegung."], "x": ["Handgelenkcurls (Unterarme)", "Farmer's Walk", "Kreuzheben"]},
  {"id": "unterarmstrecker", "r": "unterarm", "n": "Unterarmstrecker", "l": "Musculi extensores des Unterarms, Musculus supinator", "v": "b", "c": "", "w": "Eine Gruppe von Muskeln auf der Außenseite des Unterarms, der Seite des Handrückens. Sie beginnen am äußeren Knochenvorsprung des Ellbogens und ziehen zu Handgelenk und Fingern.", "f": ["Strecken das Handgelenk, der Handrücken kommt zum Unterarm.", "Strecken die Finger und öffnen die Hand.", "Halten das Handgelenk beim Greifen gerade, damit die Fingerbeuger kräftig zupacken können.", "Ein eigener kleiner Muskel, der Supinator, dreht den Unterarm nach außen, zusammen mit dem Bizeps."], "t": ["Reverse Handgelenkcurls und Reverse Curls trainieren sie.", "Schmerzen außen am Ellbogen (Tennisarm) kommen oft von Überlastung dieser Gruppe. Dann weniger Gewicht nehmen und das Handgelenk gerade halten."], "x": ["Reverse Handgelenkcurls (Unterarme)", "Reverse Curls"]},
  {"id": "gerader_bauch", "r": "rumpf", "n": "Gerader Bauchmuskel", "l": "Musculus rectus abdominis", "v": "f", "c": "", "w": "Liegt vorn am Bauch in zwei Strängen links und rechts der Mittellinie, vom Brustkorb bis zum Schambein. Sehnenstreifen teilen ihn in die Felder des Sixpacks.", "f": ["Rollt den Oberkörper ein, zieht also Brustkorb und Becken zueinander.", "Kippt das Becken nach hinten.", "Hält den Rumpf stabil, wenn Arme und Beine Kraft übertragen, z. B. beim Drücken über Kopf.", "Erhöht den Druck im Bauch, z. B. beim Anspannen vor schweren Sätzen."], "t": ["Bei Crunches Wirbel für Wirbel einrollen, nicht mit geradem Rücken hochkommen. Die Rippen ziehen Richtung Becken.", "Bei Beinheben das Becken einrollen, sonst arbeiten vor allem die Hüftbeuger."], "x": ["Crunches", "Crunches Kabelzug (kniend)", "Beinheben hängend", "Bauchroller (Ab Wheel)"]},
  {"id": "schraeg_aussen", "r": "rumpf", "n": "Äußerer schräger Bauchmuskel", "l": "Musculus obliquus externus abdominis", "v": "f", "c": "", "w": "Liegt seitlich am Bauch. Seine Fasern verlaufen schräg von den Rippen nach vorn unten, so wie die Finger, wenn du die Hände in die Hosentaschen steckst.", "f": ["Dreht den Oberkörper zur anderen Seite: Der rechte dreht die rechte Schulter nach links vorn.", "Neigt den Oberkörper zur eigenen Seite.", "Rollt den Oberkörper ein, wenn beide Seiten zusammen arbeiten.", "Verhindert ungewolltes Drehen und Kippen.", "Presst beim kräftigen Ausatmen den Bauch zusammen."], "t": ["Beim Holzhacker die Drehung aus dem Rumpf holen, die Arme bleiben dabei gestreckt.", "Beim Seitstütz und beim einseitigen Tragen arbeitet er gegen das Kippen."], "x": ["Holzhacker Kabelzug", "Russian Twists", "Seitstütz", "Rotationsmaschine"]},
  {"id": "schraeg_innen", "r": "rumpf", "n": "Innerer schräger Bauchmuskel", "l": "Musculus obliquus internus abdominis", "v": "", "c": "schraeg_aussen", "w": "Liegt unter dem äußeren schrägen Bauchmuskel. Seine Fasern verlaufen quer dazu, vom Becken schräg nach vorn oben.", "f": ["Dreht den Oberkörper zur eigenen Seite: Der rechte dreht die rechte Schulter nach hinten. Er arbeitet dabei immer mit dem äußeren schrägen Muskel der anderen Seite zusammen.", "Neigt den Oberkörper zur eigenen Seite.", "Spannt zusammen mit dem queren Bauchmuskel den Bauch wie ein Gürtel."], "t": ["Wird mit denselben Übungen trainiert wie der äußere schräge Bauchmuskel.", "Bei jeder Drehung arbeiten der äußere der einen und der innere der anderen Seite zusammen."], "x": ["Holzhacker Kabelzug", "Russian Twists"]},
  {"id": "quer_bauch", "r": "rumpf", "n": "Querer Bauchmuskel", "l": "Musculus transversus abdominis", "v": "", "c": "schraeg_aussen", "w": "Der tiefste Bauchmuskel. Er umschließt den Bauch wie ein Korsett, seine Fasern laufen quer von hinten nach vorn.", "f": ["Zieht den Bauch flach nach innen.", "Baut Druck im Bauch auf und stabilisiert so die Lendenwirbelsäule, schon bevor du Arme oder Beine bewegst.", "Hilft beim kräftigen Ausatmen, Husten und Pressen."], "t": ["Vor jedem schweren Satz tief in den Bauch einatmen und rundherum anspannen, als würde gleich jemand in den Bauch boxen. Das nennt man Bracing.", "Dead Bug, Plank und Bauchroller trainieren ihn, wenn der untere Rücken dabei ruhig bleibt."], "x": ["Plank (Unterarmstütz)", "Dead Bug", "Bauchroller (Ab Wheel)"]},
  {"id": "zwerchfell", "r": "rumpf", "n": "Zwerchfell", "l": "Diaphragma", "v": "", "c": "gerader_bauch", "w": "Eine kuppelförmige Muskelplatte im Inneren des Körpers, zwischen Brustraum und Bauchraum, unter Lunge und Herz.", "f": ["Ist der wichtigste Atemmuskel: Beim Einatmen zieht es sich zusammen und flacht ab, die Lunge füllt sich und der Bauch wölbt sich nach vorn.", "Baut zusammen mit den Bauchmuskeln und dem Beckenboden den Druck im Bauch auf, der die Wirbelsäule beim Heben stützt."], "t": ["Beim Bracing in den Bauch und in die Flanken atmen, nicht in die Brust. Die Schultern bleiben unten.", "Ruhig und tief in den Bauch atmen hilft auch in den Satzpausen beim Erholen."], "x": []},
  {"id": "beckenboden", "r": "rumpf", "n": "Beckenboden", "l": "Diaphragma pelvis", "v": "", "c": "gerader_bauch", "w": "Eine Muskelschicht, die das Becken nach unten verschließt, zwischen Schambein, Steißbein und den beiden Sitzbeinhöckern.", "f": ["Trägt die Organe im Bauch und im Becken.", "Hält Blase und Darm verschlossen und entspannt sich zum Wasserlassen.", "Spannt sich beim Husten, Niesen, Springen und schweren Heben mit an und schließt den Druckraum des Rumpfes nach unten ab."], "t": ["Geht bei schweren Sätzen oder Sprüngen ungewollt Urin ab, ist der Beckenboden überfordert. Dann leichter trainieren und ihn gezielt üben, am besten mit Anleitung durch Physiotherapie.", "Beim Pressen nicht nach unten drücken, sondern rundherum anspannen."], "x": []},
  {"id": "hueftbeuger", "r": "huefte", "n": "Hüftbeuger (Lenden-Darmbein-Muskel)", "l": "Musculus iliopsoas", "v": "f", "c": "", "w": "Liegt tief im Bauch und in der Leiste. Er kommt von der Lendenwirbelsäule und der Innenseite des Beckens und zieht zum Oberschenkelknochen.", "f": ["Hebt das Bein nach vorn, z. B. beim Knieheben.", "Zieht den Oberkörper aus dem Liegen nach oben, wenn die Beine festgehalten werden, z. B. bei Sit-ups.", "Zieht die Lendenwirbelsäule nach vorn ins Hohlkreuz, wenn er verkürzt oder sehr angespannt ist.", "Dreht den Oberschenkel leicht nach außen."], "t": ["Bei Sit-ups und Beinheben arbeitet er stark. Den Bauch spürst du mehr, wenn du das Becken dabei einrollst.", "Viel Sitzen verkürzt ihn. Ausfallschritte und Dehnen im tiefen Ausfallschritt öffnen die Hüfte."], "x": ["Knieheben hängend", "Beinheben liegend", "Sit-ups"]},
  {"id": "glut_max", "r": "huefte", "n": "Großer Gesäßmuskel", "l": "Musculus gluteus maximus", "v": "b", "c": "", "w": "Der größte Muskel des Körpers. Er bildet die Form des Pos und zieht vom Becken und vom Kreuzbein schräg zum Oberschenkel.", "f": ["Streckt die Hüfte: Er bringt das Bein nach hinten oder den Oberkörper aus dem Vorbeugen hoch, z. B. beim Aufstehen aus der Hocke.", "Dreht den Oberschenkel nach außen.", "Der obere Teil spreizt das Bein zur Seite ab, der untere Teil zieht es heran.", "Hält das Becken beim Gehen und Laufen stabil."], "t": ["Beim Hip Thrust oben das Becken leicht einrollen und den Po fest anspannen, nicht ins Hohlkreuz drücken.", "Bei Kniebeugen und Ausfallschritten tief gehen und über die ganze Fußsohle drücken, dann arbeitet er mehr.", "Ein langer Schritt bei Ausfallschritten und ein leicht nach vorn geneigter Oberkörper betonen ihn."], "x": ["Hip Thrust Langhantel", "Kreuzheben rumänisch (Langhantel)", "Bulgarian Split Squats", "Gesäß-Kickbacks Kabelzug", "Kniebeugen (Langhantel)"]},
  {"id": "glut_medius", "r": "huefte", "n": "Mittlerer Gesäßmuskel", "l": "Musculus gluteus medius", "v": "b", "c": "", "w": "Liegt seitlich oben am Becken, zum Teil unter dem großen Gesäßmuskel, und zieht zum äußeren Knochenvorsprung des Oberschenkels.", "f": ["Spreizt das Bein zur Seite ab.", "Hält beim Stehen auf einem Bein das Becken waagerecht. Fehlt die Kraft, sinkt das Becken auf der anderen Seite ab.", "Der vordere Teil dreht das Bein nach innen, der hintere Teil nach außen.", "Verhindert, dass das Knie beim Kniebeugen oder beim Landen nach innen knickt."], "t": ["Bei Abduktoren-Übungen den Oberkörper leicht nach vorn neigen, das trifft ihn besser.", "Bei einbeinigen Übungen das Becken gerade halten und das Knie über dem Fuß."], "x": ["Abduktoren Maschine", "Abduktoren Kabelzug", "Seitliches Beinheben liegend", "Clamshells", "Monster Walk (Band)"]},
  {"id": "glut_min", "r": "huefte", "n": "Kleiner Gesäßmuskel", "l": "Musculus gluteus minimus", "v": "", "c": "glut_medius", "w": "Liegt unter dem mittleren Gesäßmuskel, ganz tief an der Seite des Beckens.", "f": ["Spreizt das Bein ab und hält das Becken beim Stehen auf einem Bein, wie der mittlere Gesäßmuskel.", "Dreht das Bein nach innen.", "Zieht den Oberschenkelkopf in die Hüftpfanne und stabilisiert so das Hüftgelenk."], "t": ["Wird mit denselben Übungen trainiert wie der mittlere Gesäßmuskel."], "x": ["Abduktoren Maschine", "Seitliches Beinheben liegend"]},
  {"id": "tfl", "r": "huefte", "n": "Schenkelbindenspanner", "l": "Musculus tensor fasciae latae", "v": "f", "c": "", "w": "Ein kleiner Muskel vorn seitlich an der Hüfte. Er geht in ein langes Sehnenband über, das außen am Oberschenkel bis unter das Knie zieht.", "f": ["Spreizt das Bein ab und beugt die Hüfte.", "Dreht das Bein nach innen.", "Spannt das Sehnenband außen am Oberschenkel und stabilisiert so Hüfte und Knie beim Gehen und Laufen."], "t": ["Er übernimmt bei Abduktoren-Übungen gern die Arbeit des Gesäßes. Mit leicht gestreckter Hüfte und leicht nach außen gedrehtem Bein arbeitet wieder mehr der mittlere Gesäßmuskel."], "x": ["Abduktoren Kabelzug"]},
  {"id": "hueftrotatoren", "r": "huefte", "n": "Tiefe Hüftrotatoren", "l": "Musculus piriformis und weitere", "v": "", "c": "glut_max", "w": "Sechs kleine Muskeln tief unter dem großen Gesäßmuskel, die vom Kreuzbein und Becken quer zum Oberschenkel ziehen. Der bekannteste ist der birnenförmige Muskel (Piriformis).", "f": ["Drehen den Oberschenkel nach außen.", "Halten den Oberschenkelkopf in der Hüftpfanne.", "Halten das Knie bei Kniebeugen und Sprüngen über dem Fuß, zusammen mit den Gesäßmuskeln."], "t": ["Clamshells trainieren sie, ebenso das aktive leichte Nach-außen-Drücken der Knie bei Kniebeugen.", "Ein verspannter Piriformis kann ins Gesäß und Bein ausstrahlen. Dehnen in der Taubenhaltung hilft oft."], "x": ["Clamshells", "Monster Walk (Band)"]},
  {"id": "rectus_femoris", "r": "oberschenkel", "n": "Gerader Schenkelmuskel", "l": "Musculus rectus femoris (Quadrizeps)", "v": "f", "c": "", "w": "Liegt in der Mitte vorn auf dem Oberschenkel. Als einziger Teil des Quadrizeps beginnt er am Becken und zieht über Hüfte und Knie.", "f": ["Streckt das Knie.", "Beugt die Hüfte und hebt das Bein nach vorn.", "Bremst beim Hinsetzen und beim Bergabgehen das Beugen des Knies ab."], "t": ["Beim Beinstrecker arbeitet er stärker, wenn du die Lehne flacher stellst, weil er dann an der Hüfte gedehnt ist.", "Sissy Squats und Kniebeugen mit weit nach vorn geschobenen Knien fordern ihn stark."], "x": ["Beinstrecker", "Sissy Squats", "Kniebeugen (Langhantel)"]},
  {"id": "vastus_lateralis", "r": "oberschenkel", "n": "Äußerer Schenkelmuskel", "l": "Musculus vastus lateralis (Quadrizeps)", "v": "f", "c": "", "w": "Liegt außen am Oberschenkel und ist der größte Teil des Quadrizeps.", "f": ["Streckt das Knie kraftvoll.", "Hält die Kniescheibe zusammen mit dem inneren Schenkelmuskel in ihrer Bahn."], "t": ["Kniebeugen, Beinpresse und Hackenschmidt trainieren ihn stark.", "Die Knie zeigen bei allen Beinübungen in dieselbe Richtung wie die Zehen."], "x": ["Kniebeugen (Langhantel)", "Beinpresse 45°", "Hackenschmidt-Kniebeugen (Hack Squat)"]},
  {"id": "vastus_medialis", "r": "oberschenkel", "n": "Innerer Schenkelmuskel", "l": "Musculus vastus medialis (Quadrizeps)", "v": "f", "c": "", "w": "Liegt innen am Oberschenkel. Sein unterer Teil bildet über dem Knie die typische Tropfenform.", "f": ["Streckt das Knie zusammen mit den anderen Teilen des Quadrizeps.", "Zieht die Kniescheibe nach innen und hält sie in ihrer Bahn. Das schützt das Knie."], "t": ["Tiefe Kniebeugen und Bulgarian Split Squats fordern ihn stark.", "Beim Beinstrecker das Knie ganz strecken und oben kurz halten."], "x": ["Kniebeugen (Langhantel)", "Beinstrecker", "Bulgarian Split Squats"]},
  {"id": "vastus_intermedius", "r": "oberschenkel", "n": "Mittlerer Schenkelmuskel", "l": "Musculus vastus intermedius (Quadrizeps)", "v": "", "c": "rectus_femoris", "w": "Liegt unter dem geraden Schenkelmuskel direkt auf dem Oberschenkelknochen.", "f": ["Streckt das Knie zusammen mit den anderen Teilen des Quadrizeps.", "Ein kleiner Teil zieht an der Kapsel des Kniegelenks und verhindert, dass sie beim Strecken eingeklemmt wird."], "t": ["Wird bei allen Kniebeugen, bei der Beinpresse und beim Beinstrecker mittrainiert."], "x": ["Beinpresse 45°", "Beinstrecker"]},
  {"id": "sartorius", "r": "oberschenkel", "n": "Schneidermuskel", "l": "Musculus sartorius", "v": "f", "c": "", "w": "Der längste Muskel des Körpers. Er läuft wie ein schmales Band schräg über den Oberschenkel, von der Hüfte vorn außen bis zur Innenseite des Knies.", "f": ["Beugt die Hüfte und das Knie.", "Dreht den Oberschenkel nach außen und spreizt ihn ab.", "Alles zusammen ergibt die Haltung im Schneidersitz, daher der Name."], "t": ["Er arbeitet bei vielen Beinübungen mit, wird aber selten gezielt trainiert."], "x": []},
  {"id": "adduktoren", "r": "oberschenkel", "n": "Adduktoren", "l": "Musculi adductor longus, brevis, pectineus", "v": "f", "c": "", "w": "Eine Gruppe von Muskeln an der Innenseite des Oberschenkels, die vom Schambein zur Innenseite des Oberschenkelknochens ziehen.", "f": ["Ziehen das Bein zur Mitte heran.", "Helfen beim Beugen der Hüfte.", "Stabilisieren das Becken beim Gehen und beim Stehen auf einem Bein.", "Arbeiten bei tiefen Kniebeugen mit, vor allem bei breitem Stand."], "t": ["An der Adduktoren-Maschine langsam zurückgehen und die Dehnung kontrollieren.", "Breite Kniebeugen und Sumo-Kreuzheben fordern sie stark."], "x": ["Adduktoren Maschine", "Adduktoren Kabelzug", "Copenhagen Plank", "Kreuzheben Sumo"]},
  {"id": "adductor_magnus", "r": "oberschenkel", "n": "Großer Anzieher", "l": "Musculus adductor magnus", "v": "b", "c": "", "w": "Der größte Adduktor. Er liegt innen am Oberschenkel bis weit nach hinten und zieht vom Sitzbein zur Innenseite des Oberschenkels bis kurz über das Knie.", "f": ["Zieht das Bein zur Mitte heran.", "Sein hinterer Teil streckt die Hüfte wie ein Beinbeuger, z. B. beim Aufrichten aus tiefen Kniebeugen.", "Stabilisiert das Becken."], "t": ["Tiefe Kniebeugen und rumänisches Kreuzheben trainieren ihn kräftig mit."], "x": ["Kniebeugen (Langhantel)", "Kreuzheben rumänisch (Langhantel)", "Adduktoren Maschine"]},
  {"id": "gracilis", "r": "oberschenkel", "n": "Schlanker Muskel", "l": "Musculus gracilis", "v": "f", "c": "", "w": "Ein langer, dünner Muskel ganz innen am Oberschenkel, vom Schambein bis unter das Knie.", "f": ["Zieht das Bein zur Mitte heran.", "Beugt das Knie und dreht den Unterschenkel bei gebeugtem Knie nach innen.", "Stabilisiert die Innenseite des Knies."], "t": ["Er arbeitet bei Adduktoren-Übungen und beim Beinbeugen mit."], "x": ["Adduktoren Maschine"]},
  {"id": "biceps_femoris", "r": "oberschenkel", "n": "Zweiköpfiger Schenkelmuskel", "l": "Musculus biceps femoris (Beinbeuger)", "v": "b", "c": "", "w": "Liegt hinten außen am Oberschenkel. Der lange Kopf beginnt am Sitzbein, der kurze am Oberschenkelknochen. Beide ziehen zum Kopf des Wadenbeins außen am Knie.", "f": ["Beugt das Knie.", "Der lange Kopf streckt die Hüfte, bringt also das Bein nach hinten oder richtet den Oberkörper aus dem Vorbeugen auf.", "Dreht den Unterschenkel bei gebeugtem Knie nach außen.", "Bremst beim Sprinten das nach vorn schwingende Bein ab."], "t": ["Rumänisches Kreuzheben: Hüfte weit nach hinten schieben, bis es hinten im Oberschenkel zieht. Der Rücken bleibt gerade.", "Beim Beinbeugen die Füße leicht nach außen drehen betont ihn etwas."], "x": ["Kreuzheben rumänisch (Langhantel)", "Beinbeuger liegend", "Beinbeuger sitzend", "Nordic Hamstring Curls"]},
  {"id": "semis", "r": "oberschenkel", "n": "Innere Beinbeuger", "l": "Musculus semitendinosus und semimembranosus", "v": "b", "c": "", "w": "Zwei Muskeln hinten innen am Oberschenkel, die vom Sitzbein zur Innenseite des Schienbeins ziehen.", "f": ["Beugen das Knie.", "Strecken die Hüfte, zusammen mit dem großen Gesäßmuskel.", "Drehen den Unterschenkel bei gebeugtem Knie nach innen.", "Stabilisieren die Innenseite des Knies."], "t": ["Der sitzende Beinbeuger dehnt sie stärker, weil die Hüfte dabei gebeugt ist.", "Die Füße leicht nach innen gedreht betont sie etwas."], "x": ["Beinbeuger sitzend", "Kreuzheben rumänisch (Langhantel)", "Nordic Hamstring Curls"]},
  {"id": "gastrocnemius", "r": "unterschenkel", "n": "Zwillingswadenmuskel", "l": "Musculus gastrocnemius", "v": "fb", "c": "", "w": "Bildet mit zwei Köpfen die sichtbare Wade. Er beginnt oberhalb des Knies am Oberschenkel und geht unten in die Achillessehne über.", "f": ["Hebt die Ferse, du stellst dich auf die Zehenspitzen.", "Beugt das Knie leicht mit, weil er über das Kniegelenk zieht.", "Liefert beim Springen und Sprinten den kräftigen Abdruck."], "t": ["Wadenheben mit gestreckten Knien trainiert ihn am besten.", "Unten eine volle Dehnung zulassen und oben kurz auf den Zehenspitzen halten. Nicht federn."], "x": ["Wadenheben stehend", "Wadenheben Maschine", "Wadenheben an der Beinpresse"]},
  {"id": "soleus", "r": "unterschenkel", "n": "Schollenmuskel", "l": "Musculus soleus", "v": "b", "c": "", "w": "Liegt unter dem Zwillingswadenmuskel und ist breiter und flacher. Er beginnt unterhalb des Knies und geht ebenfalls in die Achillessehne über.", "f": ["Hebt die Ferse, vor allem bei gebeugtem Knie.", "Hält beim Stehen dauernd das Gleichgewicht, damit du nicht nach vorn kippst.", "Pumpt als Muskelpumpe Blut aus den Beinen zurück zum Herzen."], "t": ["Wadenheben im Sitzen trainiert ihn gezielt, weil der Zwillingswadenmuskel bei gebeugtem Knie schwächer arbeitet."], "x": ["Wadenheben sitzend"]},
  {"id": "tibialis_anterior", "r": "unterschenkel", "n": "Vorderer Schienbeinmuskel", "l": "Musculus tibialis anterior", "v": "f", "c": "", "w": "Liegt vorn außen neben der Schienbeinkante und zieht über den Fußrücken zur Innenseite des Fußes.", "f": ["Zieht den Fuß hoch, die Zehen kommen Richtung Schienbein.", "Kippt den Fuß nach innen, die Fußsohle zeigt zur Mitte.", "Bremst beim Aufsetzen der Ferse den Fuß ab, damit er nicht auf den Boden klatscht."], "t": ["Gehen auf den Fersen oder Fußheben gegen ein Band kräftigt ihn.", "Ein kräftiger Schienbeinmuskel beugt Schmerzen an der Schienbeinkante vor, wie sie bei Läufern häufig sind."], "x": []},
  {"id": "peroneus", "r": "unterschenkel", "n": "Wadenbeinmuskeln", "l": "Musculi fibularis longus et brevis", "v": "f", "c": "", "w": "Liegen außen am Unterschenkel neben dem Wadenbein und ziehen hinter dem Außenknöchel zum Fuß.", "f": ["Kippen den Fuß nach außen, die Fußsohle zeigt nach außen.", "Helfen beim Anheben der Ferse.", "Schützen vor dem Umknicken und stützen das Fußgewölbe."], "t": ["Gleichgewichtsübungen auf einem Bein und einbeiniges Wadenheben trainieren sie.", "Nach einem Umknicken sind sie oft geschwächt und sollten gezielt trainiert werden."], "x": ["Wadenheben einbeinig"]},
  {"id": "tibialis_posterior", "r": "unterschenkel", "n": "Hinterer Schienbeinmuskel", "l": "Musculus tibialis posterior", "v": "", "c": "soleus", "w": "Liegt ganz tief in der Wade direkt auf den Unterschenkelknochen und zieht hinter dem Innenknöchel zur Fußsohle.", "f": ["Hält das Längsgewölbe des Fußes. Ohne ihn sinkt der Fuß zum Plattfuß ein.", "Kippt den Fuß nach innen.", "Hilft beim Anheben der Ferse."], "t": ["Einbeiniges Wadenheben und Barfußgehen kräftigen ihn.", "Knickt der Fuß beim Laufen stark nach innen, ist er oft überlastet."], "x": ["Wadenheben einbeinig"]}
];
const MUS_BY_ID = new Map(MUS_LEX.map(m => [m.id, m]));
/* v480 (User 2026-12-07): alle Übungen je Muskel. p = trainiert ihn gezielt, s = arbeitet mit. Regel: g = Muskelgruppen der Übungsliste,
   re = Muster auf den normalisierten Namen, also = Schlüssel aus „mit dabei“ der Bibliothek (mmFromText), not = Ausschluss.
   Die Übungen aus MUS_LEX (x) stehen immer vorn bei p. Erzeugt aus mus_rules.py. */
const MUS_EX_RULES = {
  kopfwender: {"s": {"re": "crunch|sit-ups|v-sit|hollow|dragon flag|beinheben liegend", "not": "seitliches"}},
  splenius: {"s": {"re": "kreuzheben|rack pull|rudern (langhantel|kurzhantel beidarmig|t-bar|seal)|meadows|good morning|shrugs|hyperext|superman"}},
  levator: {"p": {"re": "shrugs"}, "s": {"re": "aufrechtes rudern|farmer|kreuzheben|rack pull"}},
  delta_vorne: {"p": {"g": ["schulter_vorne"]}, "s": {"also": ["schulter_vorne"], "re": "bankdrucken|brustpresse|liegestutz|dips|butterfly|fliegende|crossover|thruster|wall ball|burpee"}},
  delta_seite: {"p": {"g": ["schulter_seite"]}, "s": {"also": ["schulter_seite"], "re": "schulterdrucken|arnold|pike|handstand|thruster|wall ball|landmine"}},
  delta_hinten: {"p": {"g": ["schulter_hinten"]}, "s": {"also": ["schulter_hinten"], "re": "rudern|meadows|y-raise|back lever", "not": "aufrechtes"}},
  supraspinatus: {"p": {"re": "seitheben|y-raise|y-t-w"}, "s": {"re": "schulterdrucken|arnold|frontheben|aufrechtes rudern|face pull|handstand|pike"}},
  infraspinatus: {"p": {"re": "face pull|y-t-w|pull-apart"}, "s": {"g": ["schulter_hinten"], "re": "rudern (langhantel|kabelzug|maschine|t-bar|band) breit|schulterdrucken|handstand|seitheben|y-raise"}},
  teres_minor: {"p": {"re": "face pull|y-t-w|pull-apart"}, "s": {"g": ["schulter_hinten"], "re": "rudern (langhantel|kabelzug|maschine|t-bar|band) breit"}},
  subscapularis: {"s": {"re": "bankdrucken|brustpresse|dips|liegestutz|latziehen|klimmzug|uberzuge|butterfly|fliegende|crossover|handstand|planche"}},
  teres_major: {"p": {"re": "latziehen|klimmzug|uberzuge|muscle-up"}, "s": {"g": ["lat"], "re": "front lever|back lever"}},
  brust: {"p": {"g": ["brust"]}, "s": {"also": ["brust"], "re": "pike|bankdips|stutz halten|diamant|liegestutze eng|bankdrucken enger"}},
  brust_klein: {"s": {"re": "dips|stutz|liegestutz|bankdrucken|crossover von oben|muscle-up|planche"}},
  serratus: {"p": {"re": "landmine|pseudo-planche|planche lean|bauchroller"}, "s": {"re": "liegestutz|schulterdrucken|bankdrucken|brustpresse|pike|handstand|planche|y-raise|uberzuge|front lever|burpee"}},
  trapez_oben: {"p": {"re": "shrugs|aufrechtes rudern"}, "s": {"re": "farmer|kreuzheben|rack pull|umsetzen|reissen|seitheben|schulterdrucken|y-raise|handstand|thruster|schlitten|wall ball"}},
  trapez_mitte: {"p": {"g": ["trapez"], "re": "face pull|reverse butterfly|reverse flys|pull-apart|vorgebeugtes seitheben|y-t-w", "not": "shrugs"}, "s": {"re": "rudern|meadows|front lever|back lever", "not": "aufrechtes|breit"}},
  trapez_unten: {"p": {"re": "y-raise|y-t-w|schulterblatt-klimmzug"}, "s": {"g": ["trapez"], "re": "face pull|reverse butterfly|reverse flys|pull-apart|klimmzug|latziehen|uberzuge|front lever|schulterdrucken|handstand|pike|seitheben", "not": "shrugs|aufrechtes"}},
  rhomboiden: {"p": {"g": ["trapez"], "re": "rudern|meadows", "not": "shrugs|aufrechtes"}, "s": {"re": "klimmzug|latziehen|face pull|reverse|pull-apart|front lever|back lever|y-t-w"}},
  lat: {"p": {"g": ["lat"]}, "s": {"also": ["lat"], "re": "kreuzheben|rack pull|schlitten ziehen|toter hang|rudern .*breit"}},
  rueckenstrecker: {"p": {"g": ["ruecken_unten"]}, "s": {"also": ["ruecken_unten"], "re": "kniebeugen|frontkniebeugen|rumanisch|gestreckte beine|rudern (langhantel|kurzhantel beidarmig|t-bar)|pendlay|meadows|umsetzen|reissen|kettlebell swing|thruster", "not": "einbeinige|sprung|eigengewicht"}},
  multifidus: {"p": {"re": "dead bug|superman|hyperext"}, "s": {"re": "plank|seitstutz|kreuzheben|kniebeugen|good morning|bauchroller|hollow|rumanisch", "not": "einbeinige|sprung"}},
  ql: {"p": {"re": "seitstutz|farmer"}, "s": {"re": "kreuzheben|holzhacker|russian|copenhagen|rudern (kurzhantel|kettlebell) einarmig|sandsack|schlitten", "not": "rumanisch \\("}},
  bizeps: {"p": {"g": ["bizeps"]}, "s": {"also": ["bizeps"], "re": "rudern|meadows|klimmzug|latziehen|muscle-up|front lever|back lever|reverse curls", "not": "aufrechtes"}},
  brachialis: {"p": {"g": ["bizeps"], "re": "reverse curls"}, "s": {"also": ["bizeps"], "re": "rudern|meadows|klimmzug|latziehen|muscle-up", "not": "aufrechtes"}},
  brachioradialis: {"p": {"re": "hammer|reverse curls"}, "s": {"g": ["bizeps"], "re": "rudern|meadows|klimmzug|latziehen", "not": "aufrechtes"}},
  trizeps: {"p": {"g": ["trizeps"]}, "s": {"also": ["trizeps"], "re": "bankdrucken|brustpresse|liegestutz|dips|schulterdrucken|arnold|landmine|pike|handstand|planche|thruster|wall ball|burpee"}},
  unterarmbeuger: {"p": {"re": "^handgelenkcurls|farmer|toter hang"}, "s": {"also": ["unterarme"], "re": "kreuzheben|rack pull|klimmzug|latziehen|curl|shrugs|muscle-up|kettlebell swing|schlitten|umsetzen|reissen|front lever|rudern|meadows", "not": "aufrechtes|beincurl"}},
  unterarmstrecker: {"p": {"re": "reverse handgelenk|reverse curls"}, "s": {"re": "hammer|curl|farmer|kreuzheben|toter hang", "not": "beincurl"}},
  gerader_bauch: {"p": {"g": ["bauch"], "not": "russian|holzhacker|rotation|seitstutz|scheibenwischer"}, "s": {"also": ["bauch"], "re": "kniebeugen|kreuzheben|front lever|planche|burpee|thruster|schulterdrucken .*stehend", "not": "einbeinige|sprung"}},
  schraeg_aussen: {"p": {"re": "russian|holzhacker|rotation|seitstutz|scheibenwischer|copenhagen"}, "s": {"g": ["bauch"], "re": "farmer|landmine|rudern (kurzhantel|kettlebell) einarmig|sandsack|schlitten|archer"}},
  schraeg_innen: {"p": {"re": "russian|holzhacker|rotation|seitstutz|scheibenwischer|copenhagen"}, "s": {"g": ["bauch"], "re": "farmer|landmine|rudern (kurzhantel|kettlebell) einarmig|sandsack|schlitten|archer"}},
  quer_bauch: {"p": {"re": "plank|dead bug|bauchroller|hollow|seitstutz|stutz halten|l-sit|v-sit"}, "s": {"g": ["bauch"], "also": ["bauch"], "re": "kniebeugen|kreuzheben|beinpresse|schulterdrucken|thruster|umsetzen|reissen|farmer|schlitten", "not": "einbeinige|sprung"}},
  zwerchfell: {"s": {"re": "kniebeugen|kreuzheben|beinpresse|hackenschmidt|schulterdrucken|thruster|umsetzen|reissen|hip thrust|good morning|rack pull", "not": "eigengewicht|sprung|einbeinige|wadenheben"}},
  beckenboden: {"s": {"re": "kniebeugen|kreuzheben|beinpresse|burpee|sprung|seilspringen|wall ball|thruster|umsetzen|reissen|kettlebell swing", "not": "eigengewicht|einbeinige|wadenheben"}},
  hueftbeuger: {"p": {"re": "beinheben|knieheben|toes to bar|v-sit|l-sit|sit-ups|scheibenwischer|dragon flag|hollow"}, "s": {"also": ["hueftbeuger"], "re": "ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen|burpee|seilspringen|laufen|stepper|crosstrainer|sprung"}},
  glut_max: {"p": {"g": ["gesaess"], "not": "seitlich"}, "s": {"also": ["gesaess"], "re": "kniebeug|goblet|hackenschmidt|pendulum|belt squat|beinpresse|ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen|rumanisch|gestreckte beine|kreuzheben|good morning|hyperext|kettlebell swing|thruster|wall ball|umsetzen|reissen|schlitten|sprung|burpee|rack pull", "not": "wandsitzen|sissy|wadenheben"}},
  glut_medius: {"p": {"g": ["abduktoren"], "re": "kickbacks kabelzug seitlich"}, "s": {"also": ["abduktoren"], "re": "ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen|rumanisch einbeinig|glute bridge einbeinig|kniebeugen|copenhagen", "not": "wadenheben"}},
  glut_min: {"p": {"g": ["abduktoren"], "re": "kickbacks kabelzug seitlich"}, "s": {"also": ["abduktoren"], "re": "ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen|rumanisch einbeinig|glute bridge einbeinig|kniebeugen", "not": "wadenheben"}},
  tfl: {"p": {"re": "abduktoren|seitliches beinheben|kickbacks kabelzug seitlich"}, "s": {"re": "ausfallschritt|step-up|split squat|laufen|monster|clamshell"}},
  hueftrotatoren: {"p": {"re": "clamshell|monster"}, "s": {"re": "kniebeugen|abduktoren|seitliches beinheben|einbeinige|pistol|bulgarian|hip thrust|glute bridge|kickbacks kabelzug seitlich"}},
  rectus_femoris: {"p": {"g": ["quadrizeps"]}, "s": {"re": "beinheben|knieheben|toes to bar|v-sit|l-sit|sit-ups|laufen|seilspringen|thruster|wall ball"}},
  vastus_lateralis: {"p": {"g": ["quadrizeps"]}, "s": {"also": ["quadrizeps"], "re": "thruster|wall ball|umsetzen|reissen|burpee|schlitten|sumo|trap bar|seilspringen|stepper"}},
  vastus_medialis: {"p": {"g": ["quadrizeps"]}, "s": {"also": ["quadrizeps"], "re": "thruster|wall ball|umsetzen|reissen|burpee|schlitten|sumo|trap bar|seilspringen|stepper"}},
  vastus_intermedius: {"p": {"g": ["quadrizeps"]}, "s": {"also": ["quadrizeps"], "re": "thruster|wall ball|umsetzen|reissen|burpee|schlitten|sumo|trap bar|seilspringen|stepper"}},
  sartorius: {"s": {"re": "ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen|beinbeuger|nordic|beincurls|laufen"}},
  adduktoren: {"p": {"g": ["adduktoren"]}, "s": {"also": ["adduktoren"], "re": "sumo|kniebeug|goblet|hackenschmidt|pendulum|belt squat|beinpresse|ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen", "not": "sissy"}},
  adductor_magnus: {"p": {"g": ["adduktoren"], "re": "sumo"}, "s": {"re": "kniebeugen|rumanisch|gestreckte beine|kreuzheben|good morning|ausfallschritt|bulgarian|split squat|hip thrust|beinpresse|hackenschmidt", "not": "einbeinige|sprung|sissy"}},
  gracilis: {"p": {"g": ["adduktoren"]}, "s": {"re": "beinbeuger|nordic|beincurls|sumo"}},
  biceps_femoris: {"p": {"g": ["beinbeuger"]}, "s": {"also": ["beinbeuger"], "re": "kreuzheben|good morning|hip thrust|glute bridge|kettlebell swing|hyperext|bulgarian|ausfallschritt|step-up|sprung|laufen|umsetzen|reissen|schlitten"}},
  semis: {"p": {"g": ["beinbeuger"]}, "s": {"also": ["beinbeuger"], "re": "kreuzheben|good morning|hip thrust|glute bridge|kettlebell swing|hyperext|bulgarian|ausfallschritt|step-up|sprung|laufen|umsetzen|reissen|schlitten"}},
  gastrocnemius: {"p": {"g": ["waden"], "not": "sitzend"}, "s": {"also": ["waden"], "re": "sprung|seilspringen|burpee|laufen|stepper|step-up|schlitten|wall ball|thruster|umsetzen|reissen|beinbeuger|beincurls|nordic"}},
  soleus: {"p": {"g": ["waden"]}, "s": {"also": ["waden"], "re": "sprung|seilspringen|laufen|stepper|schlitten|wandsitzen|ausfallschritt|bulgarian|split squat|step-up|pistol|shrimp|einbeinige kniebeugen"}},
  tibialis_anterior: {"s": {"re": "laufen|seilspringen|kniebeugen|ausfallschritt|sprung|stepper|crosstrainer|schlitten", "not": "einbeinige"}},
  peroneus: {"p": {"re": "wadenheben einbeinig|wadenheben an der treppe"}, "s": {"g": ["waden"], "re": "pistol|shrimp|einbeinige kniebeugen|sprung|seilspringen|laufen|bulgarian|monster|rumanisch einbeinig"}},
  tibialis_posterior: {"p": {"re": "wadenheben einbeinig|wadenheben an der treppe"}, "s": {"g": ["waden"], "re": "laufen|sprung|seilspringen|pistol|einbeinige kniebeugen|bulgarian|rumanisch einbeinig"}}
};
const musAlsoMemo = new Map(), musRxMemo = new Map(), musExMemo = new Map();
const musRx = s => musRxMemo.get(s) || musRxMemo.set(s, new RegExp(s)).get(s);
function musAlso(name) {
  if (!musAlsoMemo.has(name)) {
    const e = typeof libEntry === 'function' ? libEntry(name) : null;
    const t = e ? ((typeof shortFor === 'function' ? shortFor(e.name, e.pattern) : FIG_TEXT[e.pattern]) || {}) : {};
    // nur genaue Angaben („vordere Schulter“, „Trizeps“), keine allgemeinen wie „Schultern“, „Rumpf“, „Beine“ oder „ganzer Körper“
    const exact = String(t.also || '').split(',').map(x => x.trim()).filter(x => !/^(schultern?|rücken|oberer rücken|arme|beine|rumpf|hüfte|ganze?r? körper|ausdauer)\b/i.test(x));
    musAlsoMemo.set(name, typeof mmFromText === 'function' ? mmFromText(exact.join(', ')) : new Set());
  }
  return musAlsoMemo.get(name);
}
function musHit(r, name, g) {
  if (!r) return false;
  const k = norm(name);
  if (r.not && musRx(r.not).test(k)) return false;
  return !!((r.g && r.g.includes(g)) || (r.re && musRx(r.re).test(k)) || (r.also && r.also.some(a => musAlso(name).has(a))));
}
function musExFor(m) {
  if (musExMemo.has(m.id)) return musExMemo.get(m.id);
  const R = MUS_EX_RULES[m.id] || {}, all = EXERCISE_LIST.map(([n, , g]) => [n.trim(), g]);
  const p = [...new Set([...m.x, ...all.filter(([n, g]) => musHit(R.p, n, g)).map(([n]) => n)])];
  const s = all.filter(([n, g]) => !p.includes(n) && musHit(R.s, n, g)).map(([n]) => n);
  const res = { p, s };
  musExMemo.set(m.id, res);
  return res;
}
const MX_FRONT = [
  ['kopfwender', 'M55.4,24.5 Q56.4,27.5 54.4,30.2 Q52.9,31.8 51.2,32.4 L50.7,31.6 Q53.2,29 55.4,24.5 Z'],
  ['trapez_oben', 'M56,28 Q62,34 70,38 L59,39 Q56,34 56,28 Z'],
  ['delta_vorne', 'M60,40 Q69,36 75,41 Q74,48 70,54 Q64,48 60,42 Z'],
  ['delta_seite', 'M76,42 Q81,46 80,56 Q76,57 72,55 Q75,49 76,42 Z'],
  ['brust', 'M51,41 L59,41 Q66,46 69,56 Q65,64 56,66 Q51,66 51,60 Z'],
  ['serratus', 'M66,60 Q70,59 70,66 L68,72 Q65,67 66,60 Z'],
  ['bizeps', 'M70,58 Q76,57 79,61 Q81,72 78,84 Q74,86 71,82 Q68,70 70,58 Z'],
  ['brachioradialis', 'M77.5,86.5 Q81,87 82,91 Q84,99 83.5,107 Q80,99 77.5,86.5 Z'],
  ['unterarmbeuger', 'M72,88 Q75,86.5 77,87 Q80,100 83.5,108.5 Q85,115 84,121 Q81,123 79,121 Q74,106 72,88 Z'],
  ['gerader_bauch', 'M51,68 L57,67 Q57.6,73 57.6,78.5 L51,78.5 Z'],
  ['gerader_bauch', 'M51,80 L57.7,80 Q58,85.5 58,90.5 L51,90.5 Z'],
  ['gerader_bauch', 'M51,92 L58,92 Q58.4,98 58,104 Q55,110 51,111 Z'],
  ['schraeg_aussen', 'M59,69 Q66,67 69,74 Q68,89 65,100 Q61,104 59,104 Q61,86 59,69 Z'],
  ['hueftbeuger', 'M58,107 Q62,105.5 64.5,108 Q62,114 59,119 Q57,114 58,107 Z'],
  ['tfl', 'M66.5,104 Q71,106 72,114 Q70.5,119 68.5,121 Q66.5,113 66.5,104 Z'],
  ['adduktoren', 'M51,112 Q55,112 57,120 Q56,127 53.5,134 Q51,130 51,121 Z'],
  ['sartorius', 'M65,109.5 Q66.6,111 66,113.5 Q61,124 58.2,136 Q57,144 57,151 L55.7,149 Q55.6,136 58.6,125 Q61.5,115 65,109.5 Z'],
  ['gracilis', 'M51.6,133 Q53.5,135 54.5,143 Q55,150 55,156 L53.4,156 Q52.4,145 51.6,133 Z'],
  ['rectus_femoris', 'M60.5,121 Q64,116 66.5,120 Q67.5,136 64.5,151 Q62.5,154 61,151 Q59,136 60.5,121 Z'],
  ['vastus_lateralis', 'M68,119.5 Q72,119 73,126 Q75,140 72,153 Q69,158 66,156 Q68.5,140 68,119.5 Z'],
  ['vastus_medialis', 'M56.5,139 Q59.5,140 61,147 Q62,153 60.5,157 Q56.5,158 55.5,152 Q55,145 56.5,139 Z'],
  ['gastrocnemius', 'M57.8,167 Q60.5,166 61.5,169 Q62,181 60,194 Q58,190 57.4,180 Q57,172 57.8,167 Z'],
  ['tibialis_anterior', 'M63,167.5 Q65.8,167 66.8,171 Q67.4,183 65.4,195 L63.8,195 Q63,181 63,167.5 Z'],
  ['peroneus', 'M67.6,171 Q69.2,175 68.8,184 Q68,190 66.6,193 Q67.8,182 67.6,171 Z'],
];
const MX_BACK = [
  ['trapez_oben', 'M50,26 L55,27 Q60,33 70,38 Q64,39.5 58,41 L50,39.5 Z'],
  ['trapez_mitte', 'M50,41 L58,42.5 Q63,41 67,40 Q61.5,44.5 58,50 L50,53.5 Z'],
  ['trapez_unten', 'M50,55 L58,51.5 Q56,60 53,70 L50,72 Z'],
  ['delta_hinten', 'M64,40 Q72,37 76,42 Q75,50 72,54 Q67,48 64,42 Z'],
  ['delta_seite', 'M77,42 Q81,46 80,56 Q76,57 73,54 Q76,49 77,42 Z'],
  ['infraspinatus', 'M59.5,47.5 Q64,45 67.8,49.5 Q66,55 61.5,57.5 Q58.6,53.5 59.5,47.5 Z'],
  ['teres_major', 'M62,59 Q66,57.6 69,54.5 Q71,57.5 69.5,61 Q65.5,62.2 62,59 Z'],
  ['lat', 'M55,62 Q62,61 69.5,62.6 Q71.5,67 68,79 Q62,94 56,98 Q54,84 55,62 Z'],
  ['rueckenstrecker', 'M51,75 L54,73 Q56,90 57,104 Q54,108 51,108 Z'],
  ['trizeps', 'M71,57 Q77,56 80,60 Q82,72 79,84 Q75,86 72,82 Q69,70 71,57 Z'],
  ['unterarmstrecker', 'M72,88 Q78,86 81,90 Q85,104 84,121 Q81,123 79,121 Q74,106 72,88 Z'],
  ['glut_medius', 'M59,101 Q66,99 70,105 L69,110 Q63,105 58,107 Z'],
  ['glut_max', 'M51,109 Q60,105 69,110 Q72,119 68,128 Q60,132 51,129 Z'],
  ['semis', 'M53,133 Q57,131 61,132 Q62,146 61,158 Q57,159 55,155 Q52,145 53,133 Z'],
  ['biceps_femoris', 'M62,132 Q67,131 69,134 Q71,147 67,158 Q64,160 62,158 Q63,146 62,132 Z'],
  ['adductor_magnus', 'M51,131 L52,133 Q52,142 54,150 L51,147 Z'],
  ['soleus', 'M56.6,184 Q58,189 62,190.5 Q66,189 67.4,184 Q67.6,192 64.8,198.5 Q61.5,200.5 59,198.5 Q56.4,192 56.6,184 Z'],
  ['gastrocnemius', 'M56,166 Q61,163 66,166 Q69,177 66,187 Q62,190 58,187 Q55,177 56,166 Z'],
];

// Frauenkörper: dieselbe Umformung wie in der Muskelkarte (Oberarm, Unterarm, Unterschenkel, sonst Rumpf und Oberschenkel)
const MX_SEG = { delta_seite: 'up', bizeps: 'up', trizeps: 'up', brachioradialis: 'fore', unterarmbeuger: 'fore', unterarmstrecker: 'fore',
  gastrocnemius: 'shin', soleus: 'shin', tibialis_anterior: 'shin', peroneus: 'shin' };
let mxFem = null;
function mxShapes(back) {
  if (!mmIsFem()) return back ? MX_BACK : MX_FRONT;
  if (!mxFem) {
    const fn = k => ({ up: mmFUp, fore: mmFFore, shin: mmFShin })[MX_SEG[k]] || mmFBody;
    const w = list => list.map(([k, d]) => [k, mmWarp(d, fn(k))]);
    mxFem = { front: w(MX_FRONT), back: w(MX_BACK) };
  }
  return back ? mxFem.back : mxFem.front;
}
let musView = 'f', musSel = null;
const musOpen = new Set();  // aufgeklappte Regionen und Muskeln der Liste
const musShapeOf = m => m && (m.v ? m.id : m.c);  // Fläche, die für den Muskel aufleuchtet
function musFigHtml() {
  const back = musView === 'b', sel = musSel && MUS_BY_ID.get(musSel), lit = musShapeOf(sel);
  const fem = mmIsFem();
  const half = `<path class="mm-skin" d="${fem ? mmFemData().skin : MM_SKIN}"/>` + mxShapes(back).map(([k, d]) =>
    `<path class="mx-m ${k === lit ? (sel.v ? 'on' : 'on deep') : ''}" d="${d}" data-action="mus-pick" data-id="${k}"/>`).join('');
  return `<svg class="mx-svg" viewBox="10 0 80 216" role="img" aria-label="${back ? 'Muskeln hinten' : 'Muskeln vorne'}">
      ${half}<g transform="translate(100,0) scale(-1,1)">${half}</g>${fem ? (back ? MM_HAIR_BACK : MM_HAIR_FRONT) : ''}</svg>`;
}
// Inhalt eines Muskels (unter der Figur und in der Liste gleich)
function musBodyHtml(m) {
  const under = MUS_LEX.filter(x => x.c === m.id), over = m.c && MUS_BY_ID.get(m.c);
  const chip = x => `<button class="vchip mus-chip" data-action="mus-pick" data-id="${x.id}" data-go="1">${esc(x.n)}</button>`;
  const ex = musExFor(m);
  return `<p class="mus-latin">${esc(m.l)}</p>
      <h4 class="mus-h">Lage</h4><p>${esc(m.w)}</p>
      <h4 class="mus-h">Funktionen</h4><ul class="mus-list">${m.f.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <h4 class="mus-h">Darauf achten im Training</h4><ul class="mus-list mus-tips">${m.t.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      ${over ? `<p class="mus-rel"><span>Liegt unter:</span> ${chip(over)}</p>` : ''}
      ${under.length ? `<p class="mus-rel"><span>Darunter liegt:</span> ${under.map(chip).join(' ')}</p>` : ''}
      <h4 class="mus-h">Gezielt trainiert durch (${ex.p.length})</h4>
      ${ex.p.length ? `<div class="mus-ex">${ex.p.map(n => libRow(n)).join('')}</div>` : '<p class="hint">Keine Übung aus der Bibliothek trainiert ihn gezielt. Er arbeitet bei den Übungen darunter mit.</p>'}
      ${ex.s.length ? `<details class="prog-help mus-more" ${ex.p.length ? '' : 'open'}><summary>Arbeitet mit bei (${ex.s.length})</summary>
        <div class="mus-ex">${ex.s.map(n => libRow(n)).join('')}</div></details>` : ''}`;
}
/* v481 (User 2026-12-07): Suche nach Name, Fachname, Region, Lage, Funktionen, Hinweisen und Übungen. Auf Englisch zählt auch die
   Übersetzung. Reihenfolge: Treffer im Namen, dann im Text, dann über Übungen (gezielt vor mitarbeitend). */
let musQuery = '';
const musRegion = r => (MUS_REGIONS.find(([k]) => k === r) || [])[1] || '';
const musTr = s => LANG !== 'de' && typeof tr === 'function' ? s + ' ' + tr(s) : s;
const musHayMemo = new Map();
function musHay(m) {
  const k = LANG + '|' + m.id;
  if (!musHayMemo.has(k)) musHayMemo.set(k, { name: norm([m.n, m.l, musRegion(m.r)].map(musTr).join(' ')), text: norm([m.w, ...m.f, ...m.t].map(musTr).join(' ')) });
  return musHayMemo.get(k);
}
function musSearch(q) {
  // Wortstamm: „strecken“ findet auch „streckt“, „beugen“ auch „beugt“ (die letzten Buchstaben fallen weg, mindestens 4 bleiben)
  const words = norm(q).split(/\s+/).filter(w => w.length > 1).map(w => w.length > 5 ? w.slice(0, Math.max(4, w.length - 3)) : w);
  if (!words.length) return [];
  const has = t => words.every(w => t.includes(w));
  const exHit = n => has(norm(LANG !== 'de' && typeof exDisp === 'function' ? n + ' ' + exDisp(n) : n));
  const exWhy = (lbl, list) => `<small class="mus-why"><span>${lbl}</span> ${list.slice(0, 3).map(n => `<span>${esc(n)}</span>`).join(', ')}${list.length > 3 ? ' …' : ''}</small>`;
  const out = [];
  // Reihenfolge: Name 4, Übung gezielt 3, Text (Lage, Funktion, Hinweis) 2, Übung mitarbeitend 1
  for (const m of MUS_LEX) {
    const hy = musHay(m), ex = musExFor(m), p = ex.p.filter(exHit), s = ex.s.filter(exHit);
    let score = 0, why = '';
    if (has(hy.name)) score = 4;
    else if (p.length) { score = 3; why = exWhy('Gezielt trainiert durch:', p); }
    else if (has(hy.name + ' ' + hy.text)) {
      // ein Satz mit allen Wörtern zählt mehr (Funktion vor Lage und Hinweis) als über mehrere Sätze verteilt
      const f = m.f.find(x => has(norm(musTr(x)))), t = f || [m.w, ...m.t].find(x => has(norm(musTr(x))));
      score = f ? 2.6 : t ? 2.3 : 1.5;
      if (t) why = `<small class="mus-why">${esc(t)}</small>`;
    } else if (s.length) { score = 1; why = exWhy('Arbeitet mit bei:', s); }
    if (score) out.push({ m, score, why });
  }
  return out.sort((a, b) => b.score - a.score);
}
function musResultsHtml() {
  if (!musQuery.trim()) return '';
  const res = musSearch(musQuery);
  if (!res.length) return '<p class="hint">Kein Muskel gefunden. Versuche es mit einem anderen Wort, z. B. einer Bewegung wie „strecken“ oder einer Übung.</p>';
  return `<p class="hint mus-count">${res.length} Treffer</p>` + res.map(({ m, why }) => {
    const o = musOpen.has('q:' + m.id);
    return `<details class="mus-item" ${o ? 'open' : ''}><summary data-action="mus-toggle" data-k="q:${m.id}"><span>${esc(m.n)}</span>${why}</summary>
      ${o ? `<div class="mus-body">${musBodyHtml(m)}</div>` : ''}</details>`;
  }).join('');
}
fields['mus-search'] = el => {  // nur die Treffer neu zeichnen, das Feld behält den Fokus
  musQuery = el.value;
  const r = $view.querySelector('#mus-results'), main = $view.querySelector('#mus-main');
  if (r) { r.innerHTML = musResultsHtml(); r.hidden = !musQuery.trim(); }
  if (main) main.hidden = !!musQuery.trim();
};
function renderMuscles() {
  const sel = musSel && MUS_BY_ID.get(musSel), q = musQuery.trim();
  let h = `<p class="hint explain">Wer weiß, was ein Muskel macht, spürt ihn im Training besser und führt die Übung genauer aus.
      Tippe einen Muskel an der Figur an oder klappe ihn in der Liste darunter auf. Tief liegende Muskeln findest du beim Muskel darüber.
      Über die Suche findest du Muskeln auch über eine Bewegung oder eine Übung.</p>
    <input class="inp lib-search mus-search" type="search" data-field="mus-search" autocomplete="off" autocorrect="off" spellcheck="false"
      placeholder="Muskel, Bewegung oder Übung suchen …" value="${esc(musQuery)}">
    <div id="mus-results" class="card mus-results" ${q ? '' : 'hidden'}>${musResultsHtml()}</div>
    <div id="mus-main" ${q ? 'hidden' : ''}>
    <div class="card mus-fig">
      <div class="variants mus-side">${[['f', 'Vorne'], ['b', 'Hinten']].map(([k, l]) =>
        `<button class="vchip ${musView === k ? 'on' : ''}" data-action="mus-side" data-v="${k}">${l}</button>`).join('')}</div>
      ${musFigHtml()}
      ${sel ? `<div class="mus-sel" id="mus-sel"><h3>${esc(sel.n)}</h3>${musBodyHtml(sel)}
        <button class="btn link" data-action="mus-pick" data-id="">Auswahl schließen</button></div>`
        : '<p class="hint mus-tap">Muskel antippen, um zu sehen, was er macht.</p>'}
    </div>
    <h2>Alle Muskeln</h2>`;
  for (const [r, label] of MUS_REGIONS) {
    const list = MUS_LEX.filter(m => m.r === r), open = musOpen.has('r:' + r);
    h += `<details class="award-cat mus-region" ${open ? 'open' : ''}>
      <summary data-action="mus-toggle" data-k="r:${r}">${label} <small class="hint">(${list.length})</small></summary>
      ${open ? list.map(m => { const o = musOpen.has(m.id);
        return `<details class="mus-item" ${o ? 'open' : ''}><summary data-action="mus-toggle" data-k="${m.id}"><span>${esc(m.n)}</span></summary>
          ${o ? `<div class="mus-body">${musBodyHtml(m)}</div>` : ''}</details>`; }).join('') : ''}</details>`;
  }
  return h + '</div>';
}
views.muscles = { title: 'Muskel-Lexikon', tab: 'plan', back: 'library', render: renderMuscles };
Object.assign(actions, {
  'mus-lex': () => go('muscles', {}),
  'mus-side': el => { musView = el.dataset.v === 'b' ? 'b' : 'f'; render(); },
  'mus-pick': el => {
    const id = el.dataset.id || null, m = id && MUS_BY_ID.get(id);
    musSel = musSel === id && !el.dataset.go ? null : id;
    // Auf die Seite der Figur wechseln, auf der der Muskel (bzw. der Muskel darüber) zu sehen ist
    const shape = musShapeOf(m), side = shape && (MX_FRONT.some(([k]) => k === shape) ? (MX_BACK.some(([k]) => k === shape) ? musView : 'f') : 'b');
    if (side) musView = side;
    const y = window.scrollY;
    render();
    if (el.dataset.go) { const t = document.querySelector('.mus-fig'); if (t) t.scrollIntoView({ block: 'start' }); return; }
    window.scrollTo(0, y);
    // Erklärung unter der Figur ins Bild holen (Name und die ersten Zeilen), die Figur bleibt größtenteils sichtbar
    const c = musSel && document.getElementById('mus-sel'), top = c ? c.getBoundingClientRect().top : 0;
    if (c && top > window.innerHeight - 200) window.scrollBy({ top: top - window.innerHeight + 240, behavior: 'smooth' });
  },
  'mus-toggle': el => {
    const k = el.dataset.k;
    if (musOpen.has(k)) musOpen.delete(k); else musOpen.add(k);
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  },
});
