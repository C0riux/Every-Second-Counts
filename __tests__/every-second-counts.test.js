const { getSecsRemaining, formatTime } = require('../test-functionality.js');

describe('getSecsRemaining', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-12-01T00:00:00'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('Correctly calculates the time remaining on a timer that is expiring', () => {
        expect(getSecsRemaining(new Date())).toBe(0);
    });

    test('Correctly calculates the time remaining until a given date/time', () => {
        expect(
            getSecsRemaining(new Date('2026-12-01T00:00:10'))
        ).toBe(10);
    });

    test('Correctly calculates negative time for an expired timer', () => {
        expect(
            getSecsRemaining(new Date('2026-11-30T23:59:50'))
        ).toBe(-10);
    });
});

describe('formatTime', () => {
    test('Correctly formats time using the standard format', () => {
        expect(formatTime(90061, 'standard')).toBe('01:01:01:01');
    });

    test('Defaults to standard format when no format is specified', () => {
        expect(formatTime(90061)).toBe('01:01:01:01');
    });

    test('Correctly formats time using days', () => {
        expect(formatTime(90061, 'days')).toBe(1);
    });

    test('Correctly formats time using hours', () => {
        expect(formatTime(90061, 'hours')).toBe(25);
    });

    test('Correctly formats time using minutes', () => {
        expect(formatTime(90061, 'minutes')).toBe(1501);
    });

    test('Correctly formats time using seconds', () => {
        expect(formatTime(90061, 'seconds')).toBe(90061);
    });

    test('Returns zero for negative time', () => {
        expect(formatTime(-100, 'standard')).toBe('00:00:00:00');
    });

    test('Rounds down fractional seconds', () => {
        expect(formatTime(10.9, 'seconds')).toBe(10);
    });

    test('Defaults to standard format for an invalid format', () => {
        expect(formatTime(90061, 'invalid')).toBe('01:01:01:01');
    });
});