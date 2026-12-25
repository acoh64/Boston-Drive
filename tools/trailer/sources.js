// The illustration key is shared by the on-screen imprint and the player's
// linked source list. Multiple pans over one print have the same credit.
export const sources={
  "harbor": {
    "by": "John Carwitham, c. 1730–60",
    "collection": "Library of Congress",
    "title": "A south east view of the great town of Boston",
    "note": "A view of the waterfront several decades before the Tea Party. The date on the title card refers to the protest.",
    "url": "https://www.loc.gov/item/2004671510/"
  },
  "tea": {
    "by": "N. Currier, 1846",
    "collection": "Library of Congress",
    "title": "Destruction of tea at Boston Harbor",
    "note": "Both the wide view and the close-up come from this hand-colored lithograph, made more than seventy years after the protest.",
    "url": "https://www.loc.gov/item/91795889/"
  },
  "map": {
    "by": "Page, Montrésor & Faden, 1778",
    "collection": "Library of Congress",
    "title": "Boston, its environs and harbour",
    "note": "The map shows Boston in 1775. The animated line traces an approximate crossing to Lechmere Point.",
    "url": "https://www.loc.gov/item/gm71000624/"
  },
  "lexington": {
    "by": "Amos Doolittle, 1775",
    "collection": "Concord Museum",
    "title": "The Battle of Lexington, plate I",
    "note": "After Ralph Earl. Charles E. Goodspeed reprint, Boston, 1903. Photograph by Daderot, CC0, via Wikimedia Commons.",
    "url": "https://commons.wikimedia.org/wiki/File:Plate_I,_The_Battle_of_Lexington,_Amos_Doolittle_engravings_of_the_Battle_of_Lexington_and_Concord,_December_1775,_reprint_by_Charles_E._Goodspeed,_Boston,_1903_-_Concord_Museum_-_Concord,_MA_-_DSC05585.JPG"
  },
  "concord": {
    "by": "Amos Doolittle, 1775",
    "collection": "Concord Museum",
    "title": "The Engagement at Concord, plate III",
    "note": "After Ralph Earl. Charles E. Goodspeed reprint, Boston, 1903. Photograph by Daderot, CC0, via Wikimedia Commons.",
    "url": "https://commons.wikimedia.org/wiki/File:Plate_III,_The_Engagement_at_Concord,_Amos_Doolittle_engravings_of_the_Battle_of_Lexington_and_Concord,_December_1775,_reprint_by_Charles_E._Goodspeed,_Boston,_1903_-_Concord_Museum_-_Concord,_MA_-_DSC05586.JPG"
  },
  "declaration": {
    "by": "John Dunlap, 1776",
    "collection": "U.S. National Archives",
    "title": "Declaration of Independence, Dunlap broadside",
    "note": "Printed in Philadelphia on the night of July 4. Digitized copy from the U.S. National Archives, via the Library of Congress.",
    "url": "https://www.loc.gov/item/2021667578/"
  }
}
export function credit(source){
 const item=typeof source==='string'&&Object.hasOwn(sources,source)&&sources[source]
 return item?item.by+'  ·  '+item.collection:''
}
export const invitation=[
 'Walk, bike, drive, or ride',
 'the T around Boston.',
 'Play minigames along the way.'
]
