"""Keep two game walks on the frontage of Euljiro 4-ga."""
from shapely import LineString
from barriers import clear


def frontage(points):
    start = points.index((8390.3,2617.4))
    if points[start-1:start+7] != [
        (8358,2688.5),(8390.3,2617.4),(8440.5,2614.3),(8439.8,2600.2),
        (8614.8,2589.4),(8623,2580.6),(8615,2571.8),(8614.6,2562.3)
    ]:
        raise ValueError('Euljiro junction changed, verify the old walk first')
    # Extend crossing 130042 to the clear apron on both sides. The rounded
    # north pavement follows 144788 and 107182 to the bend at the station.
    # Keep the same six indices on the market and inter-district routes.
    before = LineString(points[start-1:start+7])
    points[start:start+6] = [
        (8390.6,2616.4),(8440.4,2613.3),(8439.6,2595.3),
        (8493,2592.5),(8602.2,2584.7),(8614.6,2580.8)
    ]
    after = LineString(points[start-1:start+7])
    if not clear(after,1.05):
        raise ValueError('Euljiro shopfront obstructed')
    return after.length-before.length


def chungmuro(points):
    """Route three walks past exit 3, with a game crossing east of the junction."""
    old = [(8122.2,2565.1),(8127.8,2620.2),(8182.6,2616.2),
           (8184.8,2634.5),(8187.3,2667.8),(8214.6,2666)]
    first = points.index(old[0])
    if points[first:first+len(old)] != old:
        raise ValueError('Check Chungmuro approach and old saves')
    # North kerb along 14689800 and 14689700. Leave the station post at
    # (8154.5,2612.4) on the street side. The map has no crossing geometry
    # here. The two offset kerbs and their connection are for gameplay.
    walk = [old[0],(8126.9,2612.2),(8189.7,2608.8),
            (8191.9,2634.5),(8194.8,2667.3),old[-1]]
    if not clear(LineString(walk),1.05):
        raise ValueError('Blocked at Chungmuro')
    points[first:first+len(old)] = walk
    return LineString(walk).length - LineString(old).length


def bank_turn(points, old, walk):
    start = points.index(old[0])
    if points[start:start+len(old)] != old or len(old) != len(walk):
        raise ValueError('Review junction and saved progress')
    if not clear(LineString(walk), 1.05):
        raise ValueError('Blocked on the way to market')
    points[start:start+len(old)] = walk
    return LineString(walk).length - LineString(old).length


def jangtong(points):
    # Extend footway 63120 to the far kerb before turning east.
    old = [(7565.1,2413.6),(7563.7,2419.2),(7571.2,2424.9),(7575.4,2430.1)]
    return bank_turn(points, old, [old[0],(7562.6,2423.9),(7571.2,2427.6),old[-1]])


def changgyeong(points):
    # Keep the same number of turns. Follow 158468/158472 north past the
    # corner shop, then 158470/158471 to the far sidewalk. The first bend
    # is offset 0.63 m to clear the rounded facade of building 12807900.
    old = [(8642.4,2528.8),(8656.5,2526),(8662.8,2524.9),
           (8662.5,2520),(8675.6,2519.4)]
    return bank_turn(points, old, [old[0],(8657.1,2526.2),(8658.6,2512.4),
                                    (8675,2510.9),old[-1]])
