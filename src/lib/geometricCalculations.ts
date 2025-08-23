import { GeometricProps } from 'geometric-props';

type Isectionretangulo = {
    b: number;
    h: number;
}

type Isectiont = {
    bf: number;
    hf: number;
    bw: number;
    h: number;
}

type Isectiontmisulatriangular = Isectiont & {
    bmis: number;
    hmis: number;
}

type Isectioni = {
    bf: number;
    hf: number;
    bw: number;
    h: number;
    bi: number;
    hi: number;
}

type Isectionimisulatriangular = Isectioni & {
    bmissup: number;
    hmissup: number;
    bmisinf: number;
    hmisinf: number;
}

const retangulo = ({b, h}: Isectionretangulo) => {
    const points = [
                    {'x':-b/2, 'y':0},           //point 1
                    {'x':b/2, 'y':0},          //point 2
                    {'x':b/2, 'y':h},         //point 3
                    {'x':-b/2, 'y':h},          //point 4
                    {'x':-b/2, 'y':0}            //point 5
                ]
    
    return points
}

const t = ({bf, hf, bw, h}: Isectiont) => {
    const points = [
        {'x':-bw/2, 'y':0},                           //point 1
        {'x':bw/2, 'y':0},                            //point 2
        {'x':bw/2, 'y':h-hf},                         //point 3
        {'x':bf/2, 'y':h-hf},                         //point 4
        {'x':bf/2, 'y':h},                            //point 5
        {'x':-bf/2, 'y':h},                           //point 6
        {'x':-bf/2, 'y':h-hf},                        //point 7
        {'x':-bw/2, 'y':h-hf},                        //point 8 
        {'x':-bw/2, 'y':0}                            //point 9          
    ]
    return points
}

const tmisulatriangular = ({bf, hf, bw, h, bmis, hmis}: Isectiontmisulatriangular) => {
    const points = [
        {'x':-bw/2, 'y':0},                           //point 1
        {'x':bw/2, 'y':0},                            //point 2
        {'x':bw/2, 'y':h-hf-hmis},                    //point 3
        {'x':bw/2 + bmis, 'y':h-hf},                  //point 4
        {'x':bf/2, 'y':h-hf},                         //point 5
        {'x':bf/2, 'y':h},                            //point 6
        {'x':-bf/2, 'y':h},                           //point 7
        {'x':-bf/2, 'y':h-hf},                        //point 8
        {'x':-bw/2 - bmis, 'y':h-hf},                 //point 9
        {'x':-bw/2, 'y':h-hf-hmis},                   //point 10
        {'x':-bw/2, 'y':0}                            //point 11
    ]
    return points
}

const i = ({bf, hf, bw, h, bi, hi}: Isectioni) => {
    const points = [
        {'x':-bi/2, 'y':0},                           //point 1
        {'x':bi/2, 'y':0},                            //point 2 
        {'x':bi/2, 'y':hi},                           //point 3
        {'x':bw/2, 'y':hi},                           //point 4
        {'x':bw/2, 'y':h-hf},                         //point 5
        {'x':bf/2, 'y':h-hf},                         //point 6
        {'x':bf/2, 'y':h},                            //point 7
        {'x':-bf/2, 'y':h},                           //point 8
        {'x':-bf/2, 'y':h-hf},                        //point 9
        {'x':-bw/2, 'y':h-hf},                        //point 10
        {'x':-bw/2, 'y':hi},                          //point 11
        {'x':-bi/2, 'y':hi},                          //point 12
        {'x':-bi/2, 'y':0}                            //point 13
    ]
    return points
}

const imisulatriangular = ({bf, hf, bw, h, bi, hi, bmissup, hmissup, bmisinf, hmisinf}: Isectionimisulatriangular) => {
    const points = [
        {'x':-bi/2, 'y':0},                          
        {'x':bi/2, 'y':0},                           
        {'x':bi/2, 'y':hi},   
        {'x':bw/2 + bmisinf, 'y':hi},       
        {'x':bw/2, 'y':hi + hmisinf},  
        {'x':bw/2, 'y':h-hf-hmissup},
        {'x':bw/2 + bmissup, 'y':h-hf},
        {'x':bf/2, 'y':h-hf},
        {'x':bf/2, 'y':h},
        {'x':-bf/2, 'y':h},
        {'x':-bf/2, 'y':h-hf},
        {'x':-bw/2 - bmissup, 'y':h-hf},
        {'x':-bw/2, 'y':h-hf-hmissup},
        {'x':-bw/2, 'y':hi + hmisinf},
        {'x':-bw/2 - bmisinf, 'y':hi},
        {'x':-bi/2, 'y':hi},
        {'x':-bi/2, 'y':0}                         
    ]
    return points
}


export const sections = {
    'retangular': retangulo,
    'T': t,
    'Tmr': tmisulatriangular,
    'I': i,
    'Imr': imisulatriangular
}


// Usar 'keyof typeof' torna a manutenção mais fácil. Se uma nova seção for adicionada
// ao objeto 'sections', este tipo será atualizado automaticamente.
export type SectionType = keyof typeof sections;

// Um tipo de união para todas as possíveis dimensões.
export type SectionDimensions = Isectionretangulo | Isectiont | Isectiontmisulatriangular | Isectioni | Isectionimisulatriangular;


export const calculateProperties = (sectionType: SectionType, dimensions: SectionDimensions) => {
  let points;
  switch (sectionType) {
    case 'retangular':
      points = retangulo(dimensions as Isectionretangulo);
      break;
    case 'T':
      points = t(dimensions as Isectiont);
      break;
    case 'Tmr':
      points = tmisulatriangular(dimensions as Isectiontmisulatriangular);
      break;
    case 'I':
      points = i(dimensions as Isectioni);
      break;
    case 'Imr':
      points = imisulatriangular(dimensions as Isectionimisulatriangular);
      break;
    default:
      // Isso garante que, se um novo tipo de seção for adicionado, receberemos um erro de compilação
      // se esquecermos de adicionar um `case` para ele.
      const _exhaustiveCheck: never = sectionType;
      throw new Error(`Unknown section type: ${_exhaustiveCheck}`);
  }

  const props = new GeometricProps(points);
  
  return {
    props: props,
    points: points
  };
};