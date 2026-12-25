// Fiction written for the game. These are not listings of shop inventory.
const book=(key,title,author,bg,fg,accent,story)=>({key,title,author,bg:'#'+bg,fg:'#'+fg,accent:'#'+accent,story})
export const books={
 five:[
  book('ferry','Night Ferry','Ada Stone','102e44','ffdeb0','ea7253',
   'The last ferry left Long Wharf with one passenger and a wedding cake. When the fog lifted over East Boston, half the crew had frosting on their collars. The passenger was asleep.'),
  book('lamp','The Second Lantern','Kit Montrose','5b2432','f7dfac','ed9957',
   'Every April, my grandfather counted the lights up in the steeple. Once I counted three. The third was a boy lifting a flashlight to his attic window across the street.')
 ],
 three:[
  book('ice','Ink & Ice','Leon Vail','144744','f1e3be','8fc6be',
   'We learned to skate on the Common. I drew a map of our route on the back of a bank slip. Years later I found that slip in my coat, a perfect figure eight in your handwriting.'),
  book('red','Under the Common','Mae Baird','e6cca0','1a3341','b73b30',
   'When the doors closed at Park Street, the woman who had been knitting all the way from Alewife finally looked up. The other end of her scarf was still somewhere in Cambridge.')
 ],
 one:[
  book('park','A Fenway Summer','Sam West','204841','ffeabb','ef6956',
   'We sat so high in the bleachers we could see the lights of the next game. In the seventh, my father pulled a little pencil from his cap and taught me how to score a sacrifice.'),
  book('tea','Boston by the Cup','Ruth Penn','892e22','ffebb7','df9b58',
   'The tea shop on the wharf had a bell over the door. It rang once for a customer, twice for a delivery, and without stopping whenever the wind blew in from the islands.')
 ],
 browse:[
  book('sail','A Charles River Wind','Lucy Gale','272f51','ffdfae','eb6653',
   'We borrowed a sailboat in a dead calm and packed two sandwiches. By the time the wind found us near the bridge, we had finished lunch and made plans to sail around the world.'),
  book('snow','Snow on Beacon Hill','Ned Charles','9fc7c2','193742','bd4235',
   'After the blizzard the only mark on our street was a single red mitten. A trail of small bare handprints went up the steps to the best sledding hill in the neighborhood.')
 ],
 maps:[
  book('map','The Peninsula','L. G. Hale','f0d9a7','263736','be5638',
   'I laid my father’s map of the old shoreline over mine. Our house floated well out in the bay. My sister wrote “excellent fishing” over the spot where we kept our bicycles.'),
  book('bridge','River Crossings','Abel Hart','213840','d7bd78','e68750',
   'A printmaker missed a train while drawing the Longfellow Bridge. She put it into the picture from memory. In one window you can just make out a young woman, drawing.')
 ],
 rare:[
  book('whale','A Whale in the Bay','D. L. March','472821','edd49d','a89462',
   'On the first morning of the voyage, the captain read the log aloud. A whale had followed us out of Boston. By the second evening we had turned to follow her.'),
  book('gold','The Gilded Hill','E. A. Finch','253638','f6db8c','b88a40',
   'He patched the dome with leaves of gold so thin that one escaped on a breath of autumn air. It floated down the hill and came to rest on the nose of a very rich squirrel.')
 ]
}
export const shelves={
 five:'Yellow stickers  ·  $5',three:'Orange stickers  ·  $3',one:'White stickers  ·  $1',
 browse:'First floor  ·  New arrivals',maps:'Second floor  ·  Maps & prints',rare:'Third floor  ·  Rare books'
}
export const stickers={five:'#ffdc27',three:'#ff762d',one:'#fffbed'}
export const indexOfCart=id=>id==='lot'?'five':id
