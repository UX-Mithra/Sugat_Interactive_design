export const categories=['All Products','Tableware','Spices','Handicrafts']
const entries=[
 ['leaf-plate','Sal Leaf Plate','Round plate with a stitched rim, shown with idli and vada.'],
 ['leaf-cup','Sal Leaf Cup','A tapered cup with visible leaf veins and a stitched seam.'],
 ['leaf-bowl','Sal Leaf Bowl','A round leaf bowl with raised sides and a stitched edge.'],
 ['leaf-tray','Sal Leaf Tray','A rectangular serving tray with rounded corners and a stitched rim.'],
 ['plate','Round Plate','A round, cream-coloured plate with a raised rim, shown with dosa.'],
 ['cup','Tapered Cup','A cream-coloured cup with a rolled rim and a narrow base.'],
 ['bowl','Serving Bowl','A deep, round bowl with a wide opening, shown with rice.'],
 ['divided-tray','Three-compartment Tray','One large serving area and two smaller compartments separate the dishes.'],
 ['turmeric','Turmeric Powder','Finely ground, golden-yellow turmeric.'],
 ['cardamom','Green Cardamom','Whole green cardamom pods with a ridged surface.'],
 ['chillies','Dried Red Chillies','Whole dried red chillies, shown with their stems.'],
 ['anise','Star Anise','Whole star-shaped pods with visible seeds.'],
 ['pepper','Black Pepper','Whole black peppercorns.'],
 ['cumin','Cumin Seeds','Whole, slender cumin seeds with fine ridges.'],
 ['cinnamon','Cinnamon Sticks','Rolled cinnamon sticks, shown in a bundle.'],
 ['coriander','Coriander Seeds','Whole, round coriander seeds.'],
 ['chilli','Red Chilli Powder','Finely ground red chilli.'],
 ['elephant','Decorative Elephant','An elephant with a raised trunk and a patterned saddle on an oval base.'],
 ['floral-plate','Decorative Plate','A circular display plate with a raised floral pattern and a pedestal base.'],
 ['jar','Lidded Container','A tall container with a pointed lid and a band of leaf motifs.'],
 ['floral-bowl','Floral Bowl','A round bowl with a continuous floral band and a smooth rim.'],
 ['pierced-jar','Openwork Container','A floral container with a pierced, domed lid and a pointed finial.']
]
export const products=entries.map(([id,name,description],i)=>({
 id,name,description,category:categories[i<8?1:i<17?2:3],
 src:'/collection/'+id+'.png',
 alternate:id==='pierced-jar'?'/collection/pierced-jar-alt.png':id==='leaf-plate'?'/display/sal-plate.png':null
}))
