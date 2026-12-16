'use strict';

// Board files and coordinate colors follow the pinned Lichess _boards.scss.
const boardStyles = {flat: {
  "blue":["Blue","images/board/blue.png","#dee3e6","#788a94"],
  "blue2":["Blue 2","images/board/blue2.jpg","#97b2c7","#546f82"],
  "blue3":["Blue 3","images/board/blue3.jpg","#d9e0e6","#315991"],
  "blue-marble":["Blue Marble","images/board/blue-marble.jpg","#eae6dd","#7c7f87"],
  "canvas":["Canvas","images/board/canvas2.jpg","#d7daeb","#547388"],
  "wood":["Wood","images/board/wood.jpg","#d8a45b","#9b4d0f"],
  "wood2":["Wood 2","images/board/wood2.jpg","#a38b5d","#6c5017"],
  "wood3":["Wood 3","images/board/wood3.jpg","#d0ceca","#755839"],
  "wood4":["Wood 4","images/board/wood4.jpg","#caaf7d","#7b5330"],
  "maple":["Maple","images/board/maple.jpg","#e8ceab","#bc7944"],
  "maple2":["Maple 2","images/board/maple2.jpg","#e2c89f","#963"],
  "leather":["Leather","images/board/leather.jpg","#d1d1c9","#c28e16"],
  "green":["Green","images/board/green.png","#ffd","#6d8753"],
  "brown":["Brown","images/board/brown.png","#f0d9b5","#946f51"],
  "pink":["Pink Pyramid","images/board/pink-pyramid.png","#e8e9b7","#ed7272"],
  "marble":["Marble","images/board/marble.jpg","#93ab91","#4f644e"],
  "green-plastic":["Green Plastic","images/board/green-plastic.png","#f2f9bb","#59935d"],
  "grey":["Grey","images/board/grey.jpg","#b8b8b8","#7d7d7d"],
  "metal":["Metal","images/board/metal.jpg","#c9c9c9","#727272"],
  "olive":["Olive","images/board/olive.jpg","#b8b19f","#6d6655"],
  "newspaper":["Newspaper","images/board/svg/newspaper.svg","#fff","#8d8d8d"],
  "purple":["Purple","images/board/purple.png","#9f90b0","#7d4a8d"],
  "purple-diag":["Purple Diagonal","images/board/purple-diag.png","#e5daf0","#957ab0"],
  "ic":["IC","images/board/ic.png","#ececec","#c1c18e"],
  "horsey":["Horsey","images/board/horsey.jpg","#f0d9b5","#946f51"],
  "slate":["Slate",null,"#dddfe3","#82909b"],
}, dimensional: {
  "Black-White-Aluminium":["Black White Aluminium","images/staunton/board/Black-White-Aluminium.webp","#d9ded9","#4c4e4d"],
  "Brushed-Aluminium":["Brushed Aluminium","images/staunton/board/Brushed-Aluminium.webp","#5c5e63","#46494f"],
  "China-Blue":["China Blue","images/staunton/board/China-Blue.webp","#e7e8cc","#3c00ba"],
  "China-Green":["China Green","images/staunton/board/China-Green.webp","#e7e8cc","#48b064"],
  "China-Grey":["China Grey","images/staunton/board/China-Grey.webp","#e4e4ca","#6a6b68"],
  "China-Scarlet":["China Scarlet","images/staunton/board/China-Scarlet.webp","#e7e8cc","#ac161d"],
  "China-Yellow":["China Yellow","images/staunton/board/China-Yellow.webp","#e7e8cc","#c8dd1c"],
  "Classic-Blue":["Classic Blue","images/staunton/board/Classic-Blue.webp","#7193df","#5178a7"],
  "Gold-Silver":["Gold Silver","images/staunton/board/Gold-Silver.webp","#c0c3c8","#514d1d"],
  "Green-Glass":["Green Glass","images/staunton/board/Green-Glass.webp","#f7fafa","#a1ffb4"],
  "Light-Wood":["Light Wood","images/staunton/board/Light-Wood.webp","#dacc9f","#ac7231"],
  "Power-Coated":["Power Coated","images/staunton/board/Power-Coated.webp","#d5dad4","#939697"],
  "Purple-Black":["Purple Black","images/staunton/board/Purple-Black.webp","#bd00ac","#3e4042"],
  "Rosewood":["Rosewood","images/staunton/board/Rosewood.webp","#fae7df","#d68170"],
  "Wood-Glass":["Wood Glass","images/staunton/board/Wood-Glass.webp","#dbdae7","#e4c384"],
  "Marble":["Marble","images/staunton/board/Marble.webp","#5a9475","#265e41"],
  "Wax":["Wax","images/staunton/board/Wax.webp","#dbba8e","#d25563"],
  "Jade":["Jade","images/staunton/board/Jade.webp","#9b9591","#134e35"],
  "Woodi":["Woodi","images/staunton/board/Woodi.webp","#80713c","#62521a"],
  "Glass":["Glass","images/staunton/board/Glass.webp","#eee","#666"],
}};
const pieceStyles = {flat: {
  "cburnett":"Cburnett",
  "chessnut":"Chessnut",
  "totoy":"Totoy",
  "celtic":"Celtic",
  "fantasy":"Fantasy",
  "firi":"Firi",
  "governor":"Governor",
  "kosal":"Kosal",
  "kiwen-suwi":"Kiwen Suwi",
  "letter":"Letter",
  "merida":"Merida",
  "mono":"Mono",
  "mpchess":"MPChess",
  "papercut":"Papercut",
  "pirouetti":"Pirouetti",
  "pixel":"Pixel",
  "rhosgfx":"RhosGFX",
  "shapes":"Shapes",
  "spatial":"Spatial",
}, dimensional: {
  "Basic":"Basic",
  "CubesAndPi":"Cubes and Pi",
  "Experimental":"Experimental",
  "Glass":"Glass",
  "Metal":"Metal",
  "ModernJade":"Modern Jade",
  "ModernWood":"Modern Wood",
  "RedVBlue":"Red vs Blue",
  "Trimmed":"Trimmed",
  "Wood":"Wood",
}};
const pageThemes = {
  nova:['星云','星雲','Nova','Nova','Nova','Новая','Nova','Nova','星雲'],ember:['余烬','餘燼','Ember','Žár','Hehku','Угли','Żar','Glut','残光'],
  system:['跟随系统','跟隨系統','System','Systém','Järjestelmä','Системная','Systemowy','System','システム'],
  paper:['纸白','紙白','Paper','Papír','Paperi','Бумага','Papier','Papier','ペーパー'],
  ocean:['深海','深海','Ocean','Oceán','Meri','Океан','Ocean','Ozean','オーシャン'],
  forest:['森林','森林','Forest','Les','Metsä','Лес','Las','Wald','フォレスト'],
};
const darkDeviceTheme=matchMedia('(prefers-color-scheme: dark)');
const themeRoles={P:'Pawn',N:'Knight',B:'Bishop',R:'Rook',Q:'Queen',K:'King'};

function appearanceChoices(saved){
  const dimension=saved.boardDepth==='dimensional'?'dimensional':'flat';
  const boards=boardStyles[dimension], pieces=pieceStyles[dimension];
  const flat=dimension==='flat';
  const board=flat?saved.boardStyle:saved.dimensionalBoard;
  const piece=flat?saved.pieces:saved.dimensionalPieces;
  return {
    dimension,boards,pieces,
    board:Object.prototype.hasOwnProperty.call(boards,board)?board:flat?'brown':'Light-Wood',
    piece:Object.prototype.hasOwnProperty.call(pieces,piece)?piece:flat?'cburnett':'Basic',
  };
}

function applyBoardArtwork(choice){
  const {dimension,boards,board,piece}=choice;
  const {dataset}=document.body;
  if(dataset.board===board&&dataset.pieces===piece&&dataset.boardDepth===dimension)return;
  const style=document.body.style;
  const [,file,light,dark]=boards[board];
  const image=path=>'url("'+new URL(path,document.baseURI).href+'")';
  dataset.board=board;
  dataset.pieces=piece;
  dataset.boardDepth=dimension;
  style.setProperty('--board-art',file?image(file):
    'conic-gradient('+light+' 25%,'+dark+' 0 50%,'+light+' 0 75%,'+dark+' 0)');
  style.setProperty('--board-art-size',file?'100% 100%':'25% 25%');
  style.setProperty('---cg-ccw',light);
  style.setProperty('---cg-ccb',dark);
  const flat=dimension==='flat';
  for(const [color,initial] of [['White','w'],['Black','b']]){
    for(const [role,title] of Object.entries(themeRoles)){
      const property='---'+color.toLowerCase()+'-'+title.toLowerCase();
      const base=flat?'piece/'+piece+'/'+(piece==='mono'?'':initial)+role
        :'images/staunton/piece/'+piece+'/'+color+'-'+title;
      const path=base+(flat?'.svg':'.webp');
      style.setProperty(property,image(path));
      // Warm the selected set while the course menu is visible.
      if(typeof Image!=='undefined'){
        const icon=new Image();icon.src=path;
        icon.decode?.().catch(()=>{})
      }
      if(!flat&&(role==='B'||role==='N'))style.setProperty(property+'-flipped',image(base+'-Flipped.webp'));
    }
  }
}
