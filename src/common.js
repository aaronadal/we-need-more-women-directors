export const WOMEN = [
    'Lina Wertmüller',
    'Jane Campion',
    'Sofia Coppola',
    'Kathryn Bigelow',
    'Greta Gerwig',
    'Chloé Zhao',
    'Emerald Fennell',
]

export const PORTRAITS = {
    'Lina Wertmüller': '<img src="./women/lina-wertmuller.png" alt="Lina Wertmüller Portrait" />',
    'Jane Campion': '<img src="./women/jane-campion.png" alt="Jane Campion Portrait" />',
    'Sofia Coppola': '<img src="./women/sofia-coppola.png" alt="Sofia Coppola Portrait" />',
    'Kathryn Bigelow': '<img src="./women/kathryn-bigelow.png" alt="Kathryn Bigelow Portrait" />',
    'Greta Gerwig': '<img src="./women/greta-gerwig.png" alt="Greta Gerwig Portrait" />',
    'Chloé Zhao': '<img src="./women/chloe-zhao.png" alt="Chloé Zhao Portrait" />',
    'Emerald Fennell': '<img src="./women/emerald-fennell.png" alt="Emerald Fennell Portrait" />',
}

export function isWoman(d) { 
    return WOMEN.includes(d.name) 
}
