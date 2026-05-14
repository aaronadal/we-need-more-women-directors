import { select } from 'd3';
import { isWoman, PORTRAITS } from './common';
import womenInYears from './unisex.data.json';
import milestones from './milestones.data.json';

const STEP_SIZE = 6;

const firstYear = 1928;
const lastYear = 2021;
const years = [...Array(lastYear-firstYear+1).keys()].map((y) => y+firstYear);

function getFeaturedHtml(d) {
    const getInnerHtml = (d) => {
        const milestone = `<div class="milestone">${d.milestone || ''}</div>`;

        if(!d.hasWomen && !d.data) {
            return milestone;
        }

        const barchartAwards = `
            <div class="barchart barchart-awards">
                <div class="nominated">
                    <div class="legend"># of women nominated for most important unisex categories</div>
                    <div class="chart" data-number="${d.data.nominated}">${d.data.nominated} <span class="text">Nominated</span></div>
                </div>
                <div class="winners">
                    <div class="legend"># of winners</div>
                    <div class="chart" data-number="${d.data.winners}">${d.data.winners} <span class="text">Winner</span></div>
                </div>
            </div>
        `;

        const barchartDemographics = `
            <div class="barchart barchart-demographics">
                <!-- <div class="legend legend-men">% of men in the academy</div> -->
                <div class="legend legend-women">% of women in the academy*</div>
                <div class="chart">
                    <div class="value-men"></div>
                    <div class="value-women" style="width: ${d.data.percent}%">${d.data.percent}%</div>
                </div>
                <div class="legend legend-women">&nbsp;</div>
            </div>
        `;

        return `
            ${milestone}
            ${d.women.map((w) => PORTRAITS[w]).join('')}
            ${typeof d.data.nominated !== 'undefined' ? barchartAwards : ''}
            ${typeof d.data.percent !== 'undefined' ? barchartDemographics : ''}
        `;
    }

    return `
        <span class="value">${d.year}</span>
        <div class="info">${getInnerHtml(d)}</div>
    `
}

function prepareData(data) {
    const entry = (year) => ({
        milestone: (milestones[year] && milestones[year].milestone) || false,
        hasWomen: false,
        data: womenInYears[year] || false,
        women: []
    });

    const yearsHasWomen = data.reduce((accumulator, current) => {
        const year = current.year_ceremony;
        accumulator[year] = accumulator[year] || entry(year);

        if (isWoman(current)) {
            accumulator[year].hasWomen = true;
            accumulator[year].women.push(current.name)
        }

        return accumulator;
    } , {})

    return years.map((year) => ({year, ...yearsHasWomen[year]}))
}

function getYearFromWindowScroll(parent) {
    const element = parent.select('.current-year');

    const viewportHeight = document.body.offsetHeight;
    const halfViewport = viewportHeight / 2;

    const itemHeight = element.node().offsetHeight;
    const halfItemHeight = itemHeight/2;

    const parentHeight = parent.node().offsetHeight - itemHeight;
    const parentTop = parent.node().offsetTop;

    const scrollY = window.scrollY;
    const windowCenterHeight = scrollY + halfViewport;

    const steps = lastYear - firstYear;
    const stepPx = parentHeight / steps;

    const offset = windowCenterHeight - parentTop - itemHeight;
    const step = Math.max(-1, Math.min(steps, Math.ceil(offset / stepPx))); // Permitimos 1927 para poder activar 1928.

    return firstYear + step;
}

function keepYearCenteredOnScroll(parent, element) {
    const year = getYearFromWindowScroll(parent);
    const step = Math.max(0, year - firstYear);

    element
        .style('top', step * STEP_SIZE + 'vw')
        .text(firstYear + step);

    parent.dispatch('lapse');
}

export function init(data) {
    data = prepareData(data);

    const timeline = select('.timeline');
    const timelineYears = timeline.selectAll('.year')
        .data(data)
        .enter()
            .append('div')
            .classed('year', true)
            .classed('with-woman', (d) => d.hasWomen)
            .attr('data-year', (d) => d.year);
    
    timelineYears
        .filter((d) => d.milestone || d.hasWomen || !!d.data)
            .classed('featured', (d) => d.milestone || d.hasWomen)
            .classed('has-data', (d) => !d.milestone && !d.hasWomen)
                .append('div')
                .classed('inner', true)
                .html((d) => getFeaturedHtml(d));

    const currentYear = timeline.append('div')
        .classed('current-year featured', true);
    
    currentYear.append('div')
        .classed('inner', true)
        .text(data[0].year);

    timeline
        .selectAll('[data-target-year]')
        .style('top', function() {
            const year = this.getAttribute('data-target-year');

            return `${(year-firstYear)*STEP_SIZE}vw`
        })

    
    const timelapses = timeline.selectAll('.timelapse')
        .data(Object.entries(milestones).slice(1))
        .enter()
            .append('div')
            .classed('timelapse', true)
            .attr('data-from', (d, i) => Object.entries(milestones)[i][0])
            .attr('data-to', (d, i) => d[0])
            .style('top', function() {
                return ((this.getAttribute('data-from')-firstYear) * STEP_SIZE) + (STEP_SIZE/2) + 'vw'
            })
            .style('height', function() {
                return ((this.getAttribute('data-to')-this.getAttribute('data-from')) * STEP_SIZE) + 'vw'
            });

    timelapses
        .append('div')
        .classed('inner', true)
        .html((d) => {
            return `
            <div class="ceremony">#th ceremony</div>
            <div class="lapse">0</div>
            <div class="explanation" data-target-year="${d[0]}">${d[1].description}</div>
            `
        });

    

    select(window)
        .on('scroll.current-year', () => keepYearCenteredOnScroll(timeline, currentYear));


    timeline.on('lapse', () => {
        const year = getYearFromWindowScroll(timeline);

        timelineYears
            .filter((d) => d.milestone || d.hasWomen || !!d.data)
            .attr('data-enabled', null)
            .filter((d) => d.year <= year)
            .attr('data-enabled', '');

        timelapses
            .style('clip', function() {
                const from = this.getAttribute('data-from');
                const to = this.getAttribute('data-to');

                const minHeight = 0;
                const maxHeight = ((to-from)*STEP_SIZE);

                const heightVisible = Math.max(minHeight, Math.min(maxHeight + 1, (year - from) * STEP_SIZE));

                if(heightVisible > minHeight) {
                    this.setAttribute('data-start', '');
                }
                else {
                    this.removeAttribute('data-start')
                }

                if(heightVisible >= maxHeight) {
                    this.setAttribute('data-end', '');
                }
                else {
                    this.removeAttribute('data-end')
                }

                return `rect(0, 35vw, calc(${heightVisible >= maxHeight ? 1000 : heightVisible}vw + 2px), -5vw)`;
            });

        timelapses
            .selectAll('.lapse')
            .text(function() {
                const to = this.parentNode.parentNode.getAttribute('data-to');

                if(year > to) {
                    return to-firstYear;
                }

                return year-firstYear
            })
            .style('top', function() {
                const from = this.parentNode.parentNode.getAttribute('data-from');
                const to = this.parentNode.parentNode.getAttribute('data-to');

                const minTop = STEP_SIZE;
                const maxTop = ((to-from)*STEP_SIZE);

                const top = Math.max(minTop, Math.min(maxTop, (year-from) * STEP_SIZE));

                return `${(top)-STEP_SIZE/2}vw`;
            });

        timeline
            .selectAll('[data-target-year]')
            .attr('data-enabled', null)
            .filter(function() {
                return this.getAttribute('data-target-year') <= year
            })
            .attr('data-enabled', '');
    });
}
