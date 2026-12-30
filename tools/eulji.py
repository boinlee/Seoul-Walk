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
