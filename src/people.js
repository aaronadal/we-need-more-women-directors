import { select } from 'd3';
import { PORTRAITS, isWoman } from './common';

const getPopupContents = (d) => `
<article class="inner">
    <header>
        ${PORTRAITS[d.name] || ''}
        <h1 class="name">${d.name}</h1>
    </header>
    <p class="film">${d.film}</p>
    <p class="year">(${d.year_ceremony})</p>
</article>
`;

const cols = 21;

export function init(data) {
    const rows = Math.ceil(data.length / cols);
    const offset = 0; //cols - (data.length % cols);

    const people = select('.people');

    people.append('div')
        .classed('legend', true)
        .html(`
            <div class="legend-title">Best Director Nominations</div>
            <div class="male">
                <div class="static-nominee"><div class="inner static"></div></div>
                <div class="count">
                    <b>${data.reduce((a, e) => a + (isWoman(e) ? 0 : 1), 0)}</b> male nominations
                </div>
            </div>
            <div class="female">
                <div class="static-nominee woman"><div class="inner static"></div></div>
                <div class="count">
                    <b>${data.reduce((a, e) => a + (isWoman(e) ? 1 : 0), 0)}</b> female nominations
                </div>
            </div>
            <div class="info">Hover over nominations below to obtain more information</div>
        `)

    people.selectAll('.nominee')
        .data(data)
        .enter()
            .append('div')
            .style('margin-left', (d, i) => i === 0 && offset > 0 ? offset * 4 + 'vw' : null)
            .classed('nominee', true)
            .classed('woman', (d) => isWoman(d))
                .append('div')
                .classed('inner', true)
                    .append('aside')
                    .classed('popup', true)
                    .classed('right', (d, i) => (i + offset) % cols > 13)
                    .classed('bottom', (d, i) => Math.ceil((i + offset + 1) / cols) > rows - 7)
                    .html((d) => getPopupContents(d))

    // const summary = people
    //     .append('div')
    //     .classed('summary', true)
    // 
    // summary
    //     .append('div')
    //     .classed('men', true)
    //     .text(() => `${d3.filter(data, (d) => !isWoman(d)).length} Men`)
    // 
    // summary
    //     .append('div')
    //     .classed('women', true)
    //     .text(() => `${d3.filter(data, (d) => isWoman(d)).length} Women`)
}
