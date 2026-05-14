import { select } from 'd3';
import { PORTRAITS, isWoman } from './common';

function prepareData(data) {
    let nominee = 0;
    let winner = 0;

    return data
        .filter(d => isWoman(d))
        .map(d => {
            nominee++;
            winner = winner + (d.winner ? 1 : 0)

            return {
                ...d,
                portrait: PORTRAITS[d.name],
                nomineeNum: nominee,
                winnerNum: d.winner ? winner : null,
            }
        });
}

function ord(n) {
    if(n === 1) {
        return '1st'
    }

    if(n === 2) {
        return '2nd'
    }

    if (n === 3) {
        return '3rd'
    }

    return n + 'th'
}

function getCreditsHtml(d) {
    const nominee = `<div class="nominee">${ord(d.nomineeNum)} woman nominated for Best Director</div>`
    const winner = `<div class="winner">${ord(d.winnerNum)} woman to win<br/>Best Director</div>`

    return `
        ${d.portrait}
        <div class="name">${d.name}</div>
        ${nominee}
        ${d.winner ? winner : '<div class="space"></div>'}
    `;
}

function horizontalScroll(placeholder, wrapper, credits) {
    const minY = placeholder.node().offsetTop;
    const maxY = minY + placeholder.node().offsetHeight - document.body.offsetHeight;

    const minX = - document.body.offsetWidth/2 + credits.select('.credit').node().offsetWidth/2;
    let maxX = -minX - document.body.offsetWidth;
    credits.selectAll('.credit').each(function() { maxX += this.offsetWidth });

    const y = Math.max(minY, Math.min(maxY, window.scrollY));
    const y_ = y-minY;

    const maxY_ = maxY - minY;
    const maxX_ = maxX - minX;

    const x_ = y_ * maxX_ / maxY_;
    const x = x_ + minX;

    wrapper.style('position', () => y !== minY && y !== maxY ? 'fixed' : null)
    wrapper.style('top', () => x !== minX && x !== maxX ? 0 : y + 'px')
    credits.style('left', () => -x + 'px')
}

export function init(data) {
    data = prepareData(data)

    const placeholder = select('.credits-placeholder');
    const wrapper = select('.credits-wrapper');
    const credits = wrapper.select('.credits');
    credits.selectAll('.credit')
        .data(data)
        .enter()
            .append('div')
            .classed('credit', true)
                .append('div')
                .classed('inner', true)
                .html(getCreditsHtml)

    placeholder.style('height', wrapper.style('width').replace('px', '') * 3 + 'px');

    select(window).on('scroll', () => {
        horizontalScroll(placeholder, wrapper, credits);
    });

    select(window).on('resize', () => {
        placeholder.style('height', wrapper.style('width').replace('px', '') * 3 + 'px');
        horizontalScroll(placeholder, wrapper, credits);
    });
}
