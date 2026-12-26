/* ============ CONTENIDO: conceptos, preguntas y citas de la primera versión, sin cambios ============ */
const SABIOS={
 Tales:{f:'624–546 a. C.',l:'Mileto',a:'El agua',e:'La unidad detrás de la diversidad: un solo principio natural bajo muchas formas.',k:'Unidad',q:'El principio de todas las cosas es el agua.',s:'Testimonio de Aristóteles, Metafísica I, 3, 983b20–27'},
 Anaximandro:{f:'610–546 a. C.',l:'Mileto',a:'El ápeiron: lo indefinido, lo ilimitado',e:'El origen y el orden de los contrarios, que ningún elemento concreto podría explicar.',k:'Lo indeterminado',q:'De donde las cosas tienen su nacimiento, hacia allí tienen también su destrucción, según necesidad; pues se hacen justicia y reparación unas a otras por su injusticia, según el orden del tiempo.',s:'DK 12 B1, en Simplicio, In Physica 24.13–21'},
 Anaxímenes:{f:'586–525 a. C.',l:'Mileto',a:'El aire',e:'El proceso del cambio: cómo un solo elemento llega a ser muchas cosas.',k:'Condensación y rarefacción',q:'Así como nuestra alma, que es aire, nos sostiene, del mismo modo el soplo y el aire envuelven al mundo entero.',s:'DK 13 B2, en Aecio I, 3, 4'},
 Heráclito:{f:'540–480 a. C.',l:'Éfeso',a:'El fuego, regido por el logos',e:'El devenir: todo cambia, pero según una medida.',k:'Devenir',q:'No es posible entrar dos veces en el mismo río.',s:'Formulación tradicional; véase DK 22 B12, B49a y B91'},
 Parménides:{f:'515–450 a. C.',l:'Elea',a:'El ser, uno e inmóvil',e:'La permanencia: lo que la razón puede afirmar sin contradicción.',k:'Ser y no-ser',q:'El ser es, y el no-ser no es.',s:'DK 28 B2 y B6'},
 Demócrito:{f:'460–370 a. C.',l:'Abdera',a:'Los átomos y el vacío',e:'El cambio y la multiplicidad como reordenamiento de partículas que no nacen ni mueren.',k:'Reordenamiento',q:'Por convención existen lo dulce, lo amargo, el color; pero en realidad solo existen átomos y vacío.',s:'DK 68 B9, en Sexto Empírico, Adversus Mathematicos VII'}};
const GLOS=[['Mito','Relato tradicional que explica el origen de las cosas por la acción de dioses o fuerzas sobrenaturales. Se conserva por tradición.',2],['Logos','Razón, palabra o discurso argumentado. Explica por causas naturales y se justifica con razones y evidencias.',2],['Polis','Ciudad-estado griega. En ella los asuntos comunes se discuten en público.',1],['Ágora','Plaza de reunión y discusión de la polis.',1],['Scholé','Tiempo libre para estudiar, discutir y reflexionar. De ahí viene la palabra “escuela”.',1],['Arché','Origen, fundamento o principio. No solo de dónde comenzó todo: también lo que lo sostiene y explica.',3],['Ápeiron','Lo indefinido, indeterminado o ilimitado. El arché según Anaximandro.',5],['Condensación y rarefacción','Procesos por los que el aire se hace más denso o más sutil y se transforma en las demás cosas.',6],['Devenir','El cambio permanente de todo lo que existe.',7],['Ser','Lo único pensable y real para Parménides: no nace, no muere, no se divide, no cambia.',8],['Átomo','“Lo que no se puede dividir”. Partícula eterna e invisible que se mueve en el vacío.',9]];
const CAPS=[
 {n:'Cinco caminos en Mileto',l:'Mileto, Jonia',f:'590 a. C.',c:'Factores del origen',ob:'Reconocer los cinco factores que hicieron posible la filosofía.',ref:'Presentación, láminas 2 a 10'},
 {n:'Del mito al logos',l:'Dídima, oráculo de Apolo',f:'585 a. C.',c:'Mito y logos',ob:'Comparar la explicación mítica y la racional según causa, método, criterio de verdad y actitud.',ref:'Presentación, láminas 10 a 18; guía, parte I'},
 {n:'La pregunta por el arché',l:'Samos, templo en obra',f:'570 a. C.',c:'El problema del arché',ob:'Explicar qué significa arché y qué tres preguntas reúne.',ref:'Guía, parte II; presentación, lámina 13'},
 {n:'Tales y el agua',l:'Mileto',f:'560 a. C.',s:'Tales',c:'Tales',ob:'Comprender el agua como principio único y natural.',ref:'Guía, parte III'},
 {n:'Anaximandro y lo indefinido',l:'Mileto',f:'555 a. C.',s:'Anaximandro',c:'Anaximandro',ob:'Comprender el ápeiron y el paso a la abstracción.',ref:'Guía, parte III'},
 {n:'Anaxímenes y el aire',l:'Mileto',f:'540 a. C.',s:'Anaxímenes',c:'Anaxímenes',ob:'Explicar el cambio mediante condensación y rarefacción.',ref:'Guía, parte III'},
 {n:'Heráclito y el río',l:'Éfeso',f:'500 a. C.',s:'Heráclito',c:'Heráclito',ob:'Comprender el devenir y el logos como medida del cambio.',ref:'Guía, parte III'},
 {n:'Parménides y el ser',l:'Elea, sur de Italia',f:'475 a. C.',s:'Parménides',c:'Parménides',ob:'Seguir el argumento que niega el cambio y distinguir razón y sentidos.',ref:'Guía, parte III'},
 {n:'Demócrito y los átomos',l:'Abdera, Tracia',f:'420 a. C.',s:'Demócrito',c:'Demócrito',ob:'Entender el atomismo como respuesta al conflicto entre cambio y permanencia.',ref:'Guía, parte III'},
 {n:'El gran debate',l:'Ágora de Atenas',f:'Fuera del tiempo',c:'Heráclito y Parménides',ob:'Argumentar una posición en el primer gran debate filosófico.',ref:'Presentación, lámina 13; guía, parte III'},
 {n:'El papiro restaurado',l:'Aquí y ahora',f:'Hoy',c:'Síntesis',ob:'Sintetizar el arché, el propósito y la idea clave de cada presocrático, y formular una respuesta propia.',ref:'Guía, tabla de filósofos, Actividad 3 y Conclusión'}];
const PREG_={
 'c1-comercio':['c1-comercio','Factores del origen','¿Por qué conocer otras culturas ayuda a que nazca la filosofía?',[
   ['Porque al ver explicaciones distintas, las propias dejan de parecer obvias.',1,'Exacto. El contacto no reemplaza una creencia por otra: hace visible que se puede preguntar.'],
   ['Porque los griegos copiaron una filosofía que ya estaba hecha.',0,'Recibieron saberes valiosos, pero la pregunta por un principio racional de todo la elaboraron aquí.'],
   ['Porque el comercio los hizo ricos, y quien es rico piensa mejor.',0,'La riqueza da tiempo, pero no explica por qué alguien pondría en duda lo que siempre creyó.']],'Mercader fenicia'],
 'c1-escritura':['c1-escritura','Factores del origen','Una idea que solo se escucha se la lleva el viento. ¿Qué permite hacer una idea escrita?',[
   ['Volver sobre ella, compararla y criticarla, incluso si su autor no está.',1,'Eso es. Lo registrado puede examinarse y cuestionarse: la escritura favorece la reflexión crítica.'],
   ['Volverla verdadera: lo que está escrito ya no se discute.',0,'Al contrario: fijarla es lo que permite encontrarle errores.'],
   ['Reemplazar la conversación entre personas.',0,'La escritura no terminó con el debate del ágora. Le dio materia.']],'Escriba'],
 'c1-asamblea':['c1-asamblea','Factores del origen','Te dan la palabra. ¿Qué intervención es propia de la polis?',[
   ['“El muro cuesta cien talentos; en los últimos diez años las crecidas nos costaron el doble. Revisen las cuentas y díganme si me equivoco.”',1,'Razones a la vista y abiertas a corrección. Así se decide entre ciudadanos.'],
   ['“Hay que construirlo porque mi familia fundó esta ciudad.”',0,'Eso es apelar al linaje. ¿Qué razón le das a quien no es de tu familia?'],
   ['“Un oráculo me lo dijo en privado. No puedo explicarles más.”',0,'Si nadie puede examinarlo, nadie puede discutirlo.']],'Ciudadano'],
 'c1-mito':['c1-mito','Factores del origen','¿Cuál de estas preguntas abre un camino nuevo?',[
   ['¿Habrá una causa natural del rayo, la misma en Tiro, en Babilonia y en Mileto?',1,'Esa pregunta ya no busca al dios correcto, sino otro tipo de explicación.'],
   ['¿Cuál de los tres dioses es el más poderoso?',0,'Es interesante, pero sigue dentro del mito: solo cambia al protagonista.'],
   ['¿Qué ofrenda evita que el rayo caiga en mi casa?',0,'Eso da por cierta la explicación en vez de examinarla.']],'Viajera'],
 'c2-causa':['c2-causa','Mito y logos','Las dos explicaciones hablan del mismo rayo. ¿Qué cambió?',[['El tipo de causa: de la intención de un dios a un proceso natural y regular.',1,'Una voluntad puede cambiar de parecer. Una regularidad se puede buscar, medir y anticipar.'],['El fenómeno: los rayos antiguos eran distintos.',0,'El rayo es el mismo. Lo que cambia es la manera de dar cuenta de él.'],['Solo las palabras: en el fondo dicen lo mismo.',0,'No es lo mismo preguntar “¿quién?” y “¿para qué?” que preguntar “¿cómo?” y “¿por qué siempre?”.']]],
 'c2-valor':['c2-valor','Mito y logos','El relato de Treng Treng guarda además una enseñanza: si el mar se recoge, sube al cerro. ¿Qué muestra eso?',[['Que un mito puede transmitir sentido y memoria valiosa, aunque no explique por causas naturales.',1,'Bien visto. Pasar al logos no exige despreciar el mito, sino distinguir qué tipo de explicación ofrece.'],['Que el mito era en realidad una teoría científica.',0,'Conserva experiencia, pero no busca demostrarse con argumentos ni pruebas.'],['Que da lo mismo una explicación que otra.',0,'Cumplen funciones distintas. Para saber cuándo hay riesgo de tsunami, la diferencia importa.']]],
 'c3-sentido':['c3-sentido','El problema del arché','Alguien dice: “El arché es solo lo que hubo al comienzo; después ya no importa”. ¿Qué le responderías?',[
  ['Que también es lo que ahora sostiene las cosas y explica su modo de ser, como un cimiento.',1,'Ahí está lo filosófico: no es solo un primer momento, es un fundamento que sigue actuando.'],
  ['Que tiene razón: arché significa “antigüedad”.',0,'“Arqueología” comparte la raíz, pero el arché no es solamente lo antiguo.'],
  ['Que el arché es el dios que construyó el mundo.',0,'Sería volver a una voluntad que fabrica. Aquí se busca un principio.']],'Arquitecta'],
 'c4-uno':['c4-uno','Tales','Fuiste hielo, agua y vapor. ¿Qué descubriste con eso?',[
  ['Que un mismo principio puede presentarse en formas muy distintas.',1,'Unidad detrás de la diversidad: esa es la apuesta de Tales.'],
  ['Que hay tres principios: el hielo, el agua y el vapor.',0,'Nunca dejaste de ser la misma gota.'],
  ['Que las formas son un engaño y nada cambia de verdad.',0,'Tales acepta los cambios. Quien los pondrá en duda vive en Elea.']],'Tales'],
 'c4-valor':['c4-valor','Tales','Hoy sabemos que no todo está hecho de agua. ¿Por qué Tales sigue inaugurando la filosofía?',[
  ['Porque buscó un principio natural, único y racional, que otros pudieran discutir.',1,'Lo decisivo no fue la respuesta, sino el tipo de respuesta. A la semana ya lo estaban criticando.'],
  ['Porque acertó: la ciencia terminó dándole la razón.',0,'No acertó en el contenido. Su aporte está en otra parte.'],
  ['Porque fue la primera persona que observó la naturaleza.',0,'Egipcios y babilonios la observaron mucho antes. Lo nuevo es buscar un solo principio para todo.']],'Tales'],
 'c5-obj':['c5-obj','Anaximandro','El agua es húmeda y fría. Si el agua fuera el principio de todo, ¿qué quedaría sin explicar?',[
  ['Cómo pudo surgir el fuego, que es su contrario y al que ella destruye.',1,'¡Eso! Si uno de los contrarios fuera el principio, ya habría vencido a los demás.'],
  ['Cómo se forman la lluvia y los ríos.',0,'Eso Tales lo explica muy bien. Busca algo opuesto al agua.'],
  ['Qué dios creó el agua.',0,'Eso nos saca del camino. La objeción tiene que venir de la razón.']],'Anaximandro'],
 'c5-just':['c5-just','Anaximandro','¿Qué significa que las cosas “se hacen justicia y reparación según el orden del tiempo”?',[
  ['Que ningún contrario domina para siempre: el verano cede al invierno, y así el mundo es un orden y no un caos.',1,'Un <i>cosmos</i>: un todo regido por necesidad y equilibrio.'],
  ['Que los dioses castigan a quien se porta mal.',0,'Usa una palabra de los tribunales, pero no hay juez: hay necesidad.'],
  ['Que al final uno de los contrarios vencerá.',0,'Si venciera, sería injusticia sin reparación.']],'Anaximandro'],
 'c5-abs':['c5-abs','Anaximandro','Tales señalaba el agua con el dedo. ¿Se puede señalar el ápeiron?',[
  ['No: solo se llega a él pensando. Es un paso hacia la abstracción.',1,'Por primera vez el principio no se ve: se deduce.'],
  ['Sí, es la neblina.',0,'La neblina es algo determinado: húmeda, visible, limitada.'],
  ['No, porque Anaximandro lo inventó sin razones.',0,'Sí dio una razón: la viste hace un momento, con el agua y el fuego.']],'Anaximandro'],
 'c6-orden':['c6-orden','Anaxímenes','Si el aire se condensa cada vez más, ¿en qué orden se transforma?',[
  ['Viento, nube, agua, tierra, piedra.',1,'De lo más sutil a lo más denso. Y si en cambio se rarifica, se hace fuego.'],
  ['Fuego, viento, agua, nube, piedra.',0,'El fuego va hacia el otro lado: es aire más sutil.'],
  ['Nube, piedra, agua, viento, tierra.',0,'Piensa en lo que hiciste: cada paso es un poco más denso que el anterior.']],'Anaxímenes'],
 'c6-aporte':['c6-aporte','Anaxímenes','Volver a un elemento concreto parece un retroceso frente al ápeiron. ¿Cuál es el avance?',[
  ['Que explica cómo ocurre el cambio, con un proceso natural que se puede observar.',1,'No basta con nombrar el arché: hay que mostrar cómo produce la diversidad.'],
  ['Que el aire es más importante que el agua para vivir.',0,'Eso pudo inspirarlo, pero no es el avance filosófico.'],
  ['Que demuestra que hay muchos principios distintos.',0,'Hay uno solo, el aire. Lo que cambia es su densidad.']],'Anaxímenes'],
 'c7-logos':['c7-logos','Heráclito','Las piedras cambiaban sin parar, y aun así lograste cruzar. ¿Por qué?',[
  ['Porque el cambio seguía una medida que pude comprender.',1,'Eso es el <b>logos</b>: la ley interna del devenir. Todo cambia, pero no de cualquier modo.'],
  ['Porque el cambio es un caos y tuve suerte.',0,'Si fuera caos, jamás habrías podido anticipar la piedra siguiente.'],
  ['Porque en el fondo las piedras no cambiaban.',0,'Díselo a tus pies mojados.']],'Heráclito'],
 'c7-fuego':['c7-fuego','Heráclito','¿Por qué el fuego le sirve a Heráclito para nombrar el arché?',[
  ['Porque una llama solo existe mientras cambia: es la imagen del devenir.',1,'Detén la llama y ya no hay llama. Su permanencia es su cambio.'],
  ['Porque el fuego es el elemento más resistente y estable.',0,'Es justo lo contrario de lo que él ve en el fuego.'],
  ['Porque Prometeo se lo robó a los dioses.',0,'Hermoso relato, pero volvimos al mito.']],'Heráclito'],
 'c8-1':['c8-1','Parménides','Primera afirmación: “El ser nació alguna vez”. Si fuera cierto, ¿qué tendría que haber antes?',[
  ['El no-ser. Pero el no-ser no es, y de la nada no surge nada. Entonces el ser no nació.',1,'Primer paso. El sol y los pájaros se apagan: ya no los necesitas.'],
  ['Otro ser más antiguo. Entonces el ser nació de ese.',0,'Pero ese otro ya <i>es</i>. El ser ya estaba ahí: no nació.'],
  ['Los dioses, que lo crearon.',0,'¿Y los dioses son? Entonces ya había ser antes de que lo crearan.']],'Parménides'],
 'c8-2':['c8-2','Parménides','Segunda: “El ser puede desaparecer”. ¿Qué dice la razón?',[
  ['Desaparecer sería pasar a no ser, y el no-ser es imposible. El ser no muere.',1,'Segundo paso. Los cerros y los colores se van.'],
  ['Es posible: todos los días vemos que las cosas mueren.',0,'“Vemos”. Has llamado a los sentidos como testigos, y es la razón la que juzga.'],
  ['Es posible, si pasa el tiempo suficiente.',0,'El tiempo no puede volver pensable lo que es contradictorio.']],'Parménides'],
 'c8-3':['c8-3','Parménides','Tercera: “El ser está dividido en partes separadas”. ¿Qué habría entre una parte y otra?',[
  ['Tendría que haber no-ser que las separe. Como no lo hay, el ser es uno y continuo.',1,'Tercer paso. Se apaga el mar. Recuerda este argumento: un hombre de Abdera lo va a desafiar.'],
  ['Habría aire.',0,'¿El aire es? Entonces es ser, y no separa nada.'],
  ['Nada. Y esa nada las separa.',0,'Acabas de decir que la nada <i>es</i> algo que separa. ¿Ves la contradicción?']],'Parménides'],
 'c8-4':['c8-4','Parménides','Última: “El ser cambia”. Completa tú el argumento.',[
  ['Cambiar es llegar a ser lo que no era. Eso mezcla ser y no-ser, así que el ser no cambia.',1,'Solo queda esto: uno, completo, inmóvil. Como una esfera bien redonda.'],
  ['Cambiar es natural, así que el ser cambia con medida.',0,'Eso es de Heráclito. Aquí se trata de lo que puede pensarse sin contradicción.'],
  ['No lo sabemos: hay que observar más.',0,'Ninguna observación puede resolver una contradicción.']],'Parménides'],
 'c8-imp':['c8-imp','Parménides','No es fácil vivir como si nada cambiara. ¿Por qué, entonces, Parménides es tan importante?',[
  ['Porque obliga a distinguir lo que muestran los sentidos de lo que la razón puede afirmar con coherencia.',1,'Después de él, nadie podrá hablar del cambio sin explicar cómo es posible.'],
  ['Porque demostró que los sentidos no sirven para nada en la vida diaria.',0,'Sirven para vivir. Lo que discute es si bastan para conocer lo real.'],
  ['Porque defendió los mitos frente a los filósofos.',0,'Aunque escribe en verso y habla de una diosa, avanza con argumentos.']],'Parménides'],
 'c9-cambio':['c9-cambio','Demócrito','El árbol ardió y luego hubo un ave. ¿Qué nació y qué murió?',[
  ['Los átomos, nunca. Solo cambió su disposición.',1,'Nacer es unirse, morir es separarse. Nada sale de la nada.'],
  ['Murieron los átomos del árbol y nacieron otros.',0,'Revisa tu cuenta: cero creados, cero destruidos.'],
  ['Nada cambió: fue pura ilusión.',0,'Eso diría un eleata. La disposición sí cambió, y por eso hay un ave y no un árbol.']],'Demócrito'],
 'c9-sintesis':['c9-sintesis','Demócrito','¿Cómo responde el atomismo a los dos rivales?',[
  ['Cada átomo es eterno e indivisible, como el ser de Parménides; y se mueven y combinan sin cesar, como pide Heráclito.',1,'Permanencia en los átomos, cambio en las combinaciones.'],
  ['Le da la razón a Heráclito: también los átomos fluyen y se transforman.',0,'Los átomos no se transforman por dentro. Solo se mueven.'],
  ['Le da la razón a Parménides: existe un solo ser inmóvil.',0,'Son infinitos átomos, y se mueven.']],'Demócrito'],
 'c9-vacio':['c9-vacio','Demócrito','Para que los átomos se muevan hace falta algo que Parménides prohibió. ¿Qué es?',[
  ['El vacío: Demócrito se atreve a decir que, en cierto modo, el no-ser también existe.',1,'Es su jugada más audaz. Sin espacio vacío no hay movimiento.'],
  ['Un dios que los empuje.',0,'Su explicación es materialista: no necesita una voluntad.'],
  ['El fuego.',0,'El fuego también está hecho de átomos.']],'Demócrito'],
 'c10-fil':['c10-fil','Heráclito y Parménides','Después de este debate, ¿qué muestra que hubiera <i>varias</i> respuestas racionales?',[
  ['Que la filosofía nace como una búsqueda abierta, donde las respuestas se critican con razones.',1,'No es un conjunto de respuestas definitivas, sino una conversación que sigue.'],
  ['Que la razón fracasa, porque no todos llegan a lo mismo.',0,'El desacuerdo con razones no es un fracaso. Es lo que permite avanzar.'],
  ['Que todas las opiniones valen igual.',0,'Varias perdieron apoyo hoy, y supiste por qué.']],'Demócrito'],
 'c11-fin':['c11-fin','Síntesis','¿Por qué el paso del mito al logos marca el nacimiento de la filosofía?',[
  ['Porque la realidad comienza a comprenderse con observación, reflexión y argumentos que cualquiera puede discutir.',1,'Lo inauguraron ellos y lo acabas de ejercer tú.'],
  ['Porque desde entonces nadie volvió a creer en mitos.',0,'Los mitos siguieron, y siguen. Lo nuevo fue otra forma de explicar.'],
  ['Porque los filósofos encontraron por fin la respuesta correcta.',0,'Dieron seis respuestas distintas. Su legado son las preguntas y el modo de responderlas.']]],
 'c1-schole':['c1-schole','Factores del origen','Mira de dónde salieron más horas. ¿Qué hay que decir con honestidad sobre la scholé?',[
  ['Que hizo posible la reflexión, pero descansaba en buena parte sobre el trabajo forzado de otros.',1,'Entender una condición histórica no es justificarla. La filosofía también sirve para mirar eso de frente.'],
  ['Que los griegos simplemente eran menos flojos que otros pueblos.',0,'El tiempo no apareció por mérito: alguien hacía el trabajo.'],
  ['Que pensar es un lujo inútil.',0,'De ese tiempo salieron la geometría, la filosofía y la crítica a la propia esclavitud.']],'Anciana']};
const CLAS_={
 'c1-puerto':['c1-puerto','Factores del origen','¿De dónde llegó este conocimiento a Jonia?',['Egipto','Mesopotamia','Fenicia'],[
   ['Medir un terreno con cuerdas después de cada crecida del río.',0,'La geometría egipcia nació de medir tierras y levantar edificios.'],
   ['Registrar eclipses y astros durante siglos hasta reconocer sus ciclos.',1,'Los babilonios observaban el cielo de modo sistemático: era otro tipo de explicación.'],
   ['Un puñado de signos para anotar sonidos, útil para llevar cuentas en el mar.',2,'El alfabeto viajó con los comerciantes fenicios. Los griegos lo transformarían.']]],
 'c2-voz':['c2-voz','Mito y logos','¿Esta voz razona al modo del mito o del logos?',['Mito','Logos'],[
  ['“Es así porque así lo contaron siempre nuestros abuelos.”',0,'Criterio de verdad: la tradición. No se dan razones, se hereda el relato.'],
  ['“Observé la sombra de la vara cada mediodía y anoté cómo cambia su largo.”',1,'Método: observación y registro. Otro puede repetirlo y comprobarlo.'],
  ['“La sequía es un castigo: alguien ofendió a los dioses.”',0,'Tipo de causa: sobrenatural. Una intención divina explica el hecho.'],
  ['“Si tienes un argumento mejor que el mío, cambiaré de opinión.”',1,'Actitud: reflexiva y crítica. La verdad queda abierta a discusión.'],
  ['“Lo dijo un científico en un video con millones de vistas. No hay nada que discutir.”',0,'¡Cuidado con esta! Habla de ciencia, pero su actitud es dogmática: apela a la autoridad y cierra la discusión.'],
  ['“Dices que fue Poseidón. ¿Qué evidencia nos permitiría saber si te equivocas?”',1,'Pregunta por razones y evidencias. Nombrar a un dios no la vuelve mítica.']]],
 'c3-col':['c3-col','El problema del arché','¿Qué columna levanta esta pregunta?',['Materia','Cambio y permanencia','Unidad y multiplicidad'],[
  ['¿De qué están hechas la montaña y la nube?',0,'Pregunta por el material del que todo está hecho.'],
  ['La semilla ya no está y ahora hay un árbol. ¿Qué pasó con ella?',1,'Pregunta qué hace posible que algo cambie y qué queda en ese cambio.'],
  ['Si hay miles de cosas distintas, ¿por qué hablamos de un solo mundo?',2,'Pregunta cómo se relacionan lo uno y lo múltiple.'],
  ['¿Hay un elemento que esté presente en todos los cuerpos?',0,'De nuevo, la materia: un componente común.'],
  ['¿Sigo siendo la misma persona que a los cinco años?',1,'También tú eres un caso de cambio y permanencia.'],
  ['¿Puede una sola realidad explicar toda la diversidad?',2,'Eso es buscar la unidad detrás de la multiplicidad.'],
  ['Si quemo un leño quedan humo y ceniza. ¿Eran ya parte del leño?',0,'Pregunta por la composición de las cosas.'],
  ['¿Por qué el río nos parece el mismo si su agua no deja de pasar?',1,'Guarda esta pregunta. En Éfeso te van a esperar con ella.'],
  ['¿Son el hielo, el mar y la nube tres cosas, o una sola?',2,'Muchas apariencias, ¿una realidad? Un vecino de Mileto tiene una respuesta.']]]};
const UNE_={
 'c2-tabla':['c2-tabla','Mito y logos','Restaura la tabla: ¿qué criterio cambia en cada paso del mito al logos?',[['Expresión','Del relato oral al texto que se puede revisar'],['Método','De la herencia cultural a observar, discutir y argumentar'],['Causa','De la acción de los dioses a principios y leyes naturales'],['Verdad','De “así lo cuenta la tradición” a “¿qué razones tengo?”'],['Actitud','De la credulidad dogmática a la reflexión crítica']]]};
const NOTA_={
 'n1':['n1','¿Cómo progresa más una sociedad: aislándose de otras culturas o compartiendo abiertamente con ellas? ¿Por qué?','Apóyate en al menos uno de los cinco factores.'],
 'n2':['n2','¿Existen hoy explicaciones míticas? Da un ejemplo y di qué rasgo de la tabla lo delata.','Puede ser una noticia, una cadena de mensajes, una costumbre o una creencia.'],
 'n3':['n3','¿Por qué crees que los primeros filósofos buscaron <i>un solo</i> principio para explicar toda la realidad? ¿Qué ventaja tiene?'],
 'n4':['n4','Si tuvieras que defender a Tales ante la asamblea, ¿qué tres observaciones usarías a favor del agua?'],
 'n5':['n5','¿Te parece mejor explicar el mundo con algo visible, como el agua, o con algo que solo se puede pensar, como el ápeiron? ¿Por qué?'],
 'n6':['n6','Tales, Anaximandro y Anaxímenes se corrigieron uno a otro. ¿Qué tiene esa cadena de críticas que no tenga la transmisión de un mito?'],
 'n7':['n7','Mira una foto tuya de hace diez años. Si todo cambia, ¿qué significa que sigas siendo tú?'],
 'n8':['n8','¿Recuerdas una vez en que tus sentidos te engañaron? ¿Cómo lo supiste: con otro sentido o con la razón?'],
 'n9':['n9','Lo dulce de la miel, ¿está en la miel o en quien la prueba? ¿La realidad es tal como la percibimos?'],
 'n10':['n10','¿Quién te convence más: Heráclito, Parménides o Demócrito? Da una razón a favor y una objeción que debas enfrentar.'],
 'n11':['n11','¿Cuál es, para ti, el principio que sostiene o explica todas las cosas? Defiéndelo con razones y anticipa una objeción.','No hay respuesta correcta. Sí hay respuestas mejor y peor argumentadas.']};
const FEN=[['rayo','El rayo','Zeus, señor del cielo, lanza el rayo contra quien rompe los juramentos.','En la nube se separan cargas eléctricas. Cuando la diferencia es enorme, se descargan hacia el suelo.'],
  ['estaciones','Las estaciones','Deméter deja estéril la tierra mientras su hija Perséfone vive con Hades. Cuando regresa, todo florece.','La Tierra gira inclinada alrededor del Sol. Cuando el hemisferio sur queda inclinado hacia el Sol, en Chile es verano.'],
  ['temblor','El terremoto','Poseidón, “el que sacude la tierra”, golpea con su tridente cuando se enoja.','La placa de Nazca se hunde bajo la Sudamericana. La tensión acumulada se libera de golpe.'],
  ['serpientes','El mar que sube','En el relato mapuche, Kay Kay Vilu levanta las aguas y Treng Treng Vilu eleva los cerros para salvar a la gente.','Un sismo bajo el océano desplaza el fondo y empuja toda el agua que tiene encima: un tsunami.']];
const DEBATE={
 Heráclito:[
 ['Dices que el río cambia por completo. Entonces, ¿de qué río hablas? Nombras algo que ya no es.',[
  ['El río es río precisamente porque sus aguas corren. Si se detuvieran, sería un estanque. Su unidad está en su cambio.',15,'Respuesta directa: muestras una unidad que existe gracias al devenir.'],
  ['En el fondo tienes razón: el río verdadero no cambia nunca, solo lo parece.',-10,'Le regalaste el debate. Esa es la tesis de Parménides, no la tuya.'],
  ['Los ríos son muy útiles para el comercio y los cultivos.',-5,'Es cierto, pero no viene al caso. La asamblea se distrae.']]],
 ['Tus sentidos te engañan: el remo parece quebrado en el agua, y está recto. ¿Por qué confías en ellos?',[
  ['No me quedo en ellos. Ojos y oídos son malos testigos para quien no comprende: es la razón la que descubre una medida en lo que cambia.',15,'Bien. Heráclito también busca un logos, no solo impresiones.'],
  ['Los sentidos nunca se equivocan.',-10,'Acaba de darte un contraejemplo: el remo.'],
  ['Todos los sabios de Éfeso confían en sus ojos.',-10,'Apelas a la autoridad. Eso no responde al argumento.']]],
 ['Cambiar es pasar de ser a no ser. Pero el no-ser no es. Luego el cambio es imposible.',[
  ['Cuando el día se hace noche, nada cae en la nada: un contrario pasa a ser el otro. Cambiar es transformarse, no desaparecer.',15,'Excelente. Atacas la premisa: niegas que cambiar sea pasar por el no-ser.'],
  ['El cambio es posible porque lo vemos todos los días.',-5,'Él ya puso en duda la vista. Hay que discutir la premisa, no repetir la evidencia.'],
  ['El cambio existe porque los dioses lo quieren.',-10,'Volviste al mito en medio de un debate de razones.']]],
 ['Si todo fluye, también fluye lo que afirmas. ¿Por qué tu verdad sería estable?',[
  ['Porque lo que se mantiene es el logos: la medida según la cual todo cambia. El fuego se enciende con medida y se apaga con medida.',15,'Lo permanente es la ley del cambio, no una cosa inmóvil.'],
  ['Es verdad: mañana quizás diga lo contrario.',-10,'Con eso, tu tesis se cae sola.'],
  ['Porque yo soy el único que la entiende.',-10,'Muy de Heráclito, pero no es un argumento.']]]],
 Parménides:[
 ['Mira el río: nunca entras dos veces en las mismas aguas. ¿Cómo puedes negar el cambio?',[
  ['No niego que los ojos lo muestren. Niego que eso baste: hay que preguntar a la razón si puede pensarse sin contradicción.',15,'Distingues apariencia y razón: ahí se juega todo tu argumento.'],
  ['Es cierto que todo cambia, pero muy lentamente.',-10,'Concediste el cambio. Para Parménides no hay ni mucho ni poco.'],
  ['Prefiero no hablar de ríos.',-5,'Evitar la objeción no es responderla.']]],
 ['El niño se hace joven y el joven, anciano. ¿No es eso devenir?',[
  ['Si el niño dejó de ser por completo, ¿quién envejeció? Y si algo siguió siendo, eso es lo real, no el cambio.',15,'Fuerte: lo obligas a reconocer algo que permanece.'],
  ['Es que así lo dispuso el destino.',-10,'El destino no explica si el cambio es pensable.'],
  ['Sí, y cada edad tiene su propio encanto.',-5,'Simpático, pero le diste la razón.']]],
 ['Los contrarios se transforman: lo frío se calienta, lo húmedo se seca. Lo sabe cualquiera.',[
  ['Que lo diga cualquiera no lo hace verdadero. Para que surja un calor que no era, algo tendría que venir del no-ser, y de la nada no viene nada.',15,'Separas opinión común y verdad, y aplicas tu principio.'],
  ['Los contrarios se hacen justicia según el orden del tiempo.',-10,'Eso es de Anaximandro, y además acepta el cambio.'],
  ['En Elea hace más calor que en Éfeso.',-5,'Un dato del clima no es un argumento.']]],
 ['Tu ser inmóvil no explica nada del mundo en que vivimos.',[
  ['Distingo dos caminos: el de la opinión, donde aparece ese mundo, y el de la verdad. No explico menos: exijo más a lo que llamamos real.',15,'Cierras con tu distinción central y conviertes la crítica en una virtud.'],
  ['El mundo en que vivimos no me interesa.',-10,'La asamblea vive en él. Perdiste apoyo.'],
  ['Mi maestro me enseñó que es así, y con eso basta.',-10,'La tradición no es un criterio de verdad en esta plaza.']]]]};
const PREGS={n1:'¿Cómo progresa más una sociedad: aislándose o compartiendo con otras culturas?',n2:'¿Existen hoy explicaciones míticas? Ejemplo y rasgo que lo delata.',n3:'¿Por qué buscaron un solo principio para toda la realidad?',n4:'Tres observaciones a favor del agua.',n5:'¿Explicar con algo visible o con algo que solo se piensa?',n6:'¿Qué tiene la cadena de críticas que no tenga un mito?',n7:'Si todo cambia, ¿qué significa que sigas siendo tú?',n8:'Una vez en que tus sentidos te engañaron.',n9:'¿La realidad es tal como la percibimos?',n10:'¿Quién te convence más? Una razón y una objeción.',n11:'Mi arché: el principio que sostiene todas las cosas.'};
/* atajos: el texto vive aquí; la puesta en escena, en el relato */
const preg=(id,o={})=>{const a=PREG_[id];return pregunta(a[0],a[1],a[2],a[3],a[4]||'',o)},clas=(id,o={})=>clasifica(...CLAS_[id],o),nota=(id,o={})=>{const a=NOTA_[id];return escribe(a[0],a[1],a[2]||'',o)};
