package app.tricorder.ui

/** A rectangle in dp. */
data class Box(val l: Float, val t: Float, val r: Float, val b: Float) {
    val w: Float get() = r - l
    val h: Float get() = b - t
    fun intersects(o: Box): Boolean = l < o.r && o.l < r && t < o.b && o.t < b
    fun inside(o: Box): Boolean = l >= o.l && t >= o.t && r <= o.r && b <= o.b
}

/** The four ways the phone is held. The inner display counts as unfolded in either orientation. */
enum class Posture { UNFOLDED_LANDSCAPE, UNFOLDED_UPRIGHT, FOLDED_LANDSCAPE, FOLDED_UPRIGHT }

/** Sizes of the frame, in dp. Two sets: the cover display and the inner display. */
class Metrics(
    val sidebar: Float,
    val header: Float,
    val footer: Float,
    val outerRadius: Float,
    val innerRadius: Float,
    /** Black gap between frame blocks. */
    val gap: Float,
    /** From the sidebar to the content. */
    val inset: Float,
    /** From the content to the open edges of the screen. */
    val edge: Float,
    /** Between the frame bars and the content. */
    val bar: Float,
) {
    /** How far the elbows reach along the sidebar. */
    val elbow: Float get() = header + outerRadius + 18f

    // A sidebar that begins part of the way down has an elbow of its own there, whose arm runs on
    // across the screen as a bar (Arrangement.divider).
    /** How far that elbow reaches along the sidebar. */
    val stub: Float get() = if (sidebar < 100f) 44f else 56f
    /** How thick that bar is. */
    val divider: Float get() = 14f

    companion object {
        val COVER = Metrics(sidebar = 77f, header = 36f, footer = 40f, outerRadius = 56f, innerRadius = 23f, gap = 4f, inset = 14f, edge = 12f, bar = 8f)
        val INNER = Metrics(sidebar = 110f, header = 52f, footer = 47f, outerRadius = 80f, innerRadius = 33f, gap = 6f, inset = 29f, edge = 12f, bar = 12f)
    }
}

/**
 * Where everything on the scan screen goes, for one screen size: pure geometry in dp, no Android
 * classes, so it can be tested (ArrangementTest checks that nothing overlaps, nothing touches the
 * picture and nothing lies on the frame). The frame is drawn by ChromeView from [metrics] and
 * [divider]; the boxes here are the content.
 *
 * The same order of parts in every posture: the picture with its scale; the result (raw and
 * estimate); the record pills; MEASURE, always the bottom-right control.
 */
class Arrangement(
    val width: Float,
    val height: Float,
    val posture: Posture,
    val metrics: Metrics,
    /** The well the thermal picture is fitted into, whichever way it is turned. */
    val picture: Box,
    /** The picture's scale, under it. */
    val key: Box,
    /** Raw value and estimate, or the state of the sweep. */
    val result: Box,
    /** The stage-by-stage table; only where there is room for it. */
    val detail: Box?,
    /** The quick ambient setter; where there is no room it lives in SETUP instead. */
    val ambient: Box?,
    /** SUBJECT, EAR REF, CAPTURE, in that order. */
    val pills: List<Box>,
    val measure: Box,
    /**
     * What SETUP, DIAG or LOG take over while open; whatever it overlaps makes way. That includes
     * MEASURE where it lies under the panel: it is offered on the scan view only. The picture, its
     * scale and the ambient setter never make way.
     */
    val aux: Box,
    /**
     * Null: the sidebar runs the whole height (the frame is a C). Folded and upright the screen
     * is narrow, so there the picture and its scale take the full width and the sidebar begins
     * under them, beside the controls (the owner's idea, 2026-11-26). This is then the bar its
     * elbow runs into, across the whole screen: it divides the picture from what is under it,
     * so a panel there has no section head of its own.
     */
    val divider: Box? = null,
) {
    /** Where the sidebar begins, from the top. */
    val sidebarTop: Float get() = divider?.t ?: 0f

    /** Everything except the picture and the panel that can replace parts of it. */
    val controls: List<Box> get() = listOfNotNull(key, result, detail, ambient, measure) + pills

    companion object {
        const val PILL = 77f
        private const val PILL_GAP = 23f
        /** The picture's scale: this far under the picture, this high. */
        private const val KEY_GAP = 12f
        private const val KEY_H = 22f

        /**
         * How high a pill [w] wide may be, dp: a pill is at least twice as long as it is high and
         * never higher than [PILL]. Where the room is narrow a pill gets lower, not rounder: round
         * buttons break the LCARS look and buy nothing (the owner, 2026-11-26).
         */
        fun pillHeight(w: Float): Float = minOf(PILL, w / 2f)

        /** The same for a bar cut into parts (SegmentBar), from the width of one [part]: each part stays clearly longer than high. */
        fun barHeight(part: Float): Float = minOf(PILL, part / 1.5f)

        private fun keyUnder(picture: Box, l: Float, r: Float) = Box(l, picture.b + KEY_GAP, r, picture.b + KEY_GAP + KEY_H)

        fun of(width: Float, height: Float, unfolded: Boolean): Arrangement {
            val m = if (unfolded) Metrics.INNER else Metrics.COVER
            val x0 = m.sidebar + m.inset
            val x1 = width - m.edge
            val y0 = m.header + m.bar
            val y1 = height - m.footer - m.bar
            val landscape = width > height
            return when {
                unfolded && landscape -> unfoldedLandscape(width, height, m, x0, y0, x1, y1)
                unfolded -> unfoldedUpright(width, height, m, x0, y0, x1, y1)
                landscape -> foldedLandscape(width, height, m, x0, y0, x1, y1)
                else -> foldedUpright(width, height, m, x0, y0, x1, y1)
            }
        }

        /** SUBJECT, EAR REF, CAPTURE stacked above MEASURE in one column. */
        private fun stack(l: Float, r: Float, measure: Box): List<Box> {
            val capture = Box(l, measure.t - PILL_GAP - PILL, r, measure.t - PILL_GAP)
            val ear = Box(l, capture.t - PILL_GAP - PILL, r, capture.t - PILL_GAP)
            val subject = Box(l, ear.t - PILL_GAP - PILL, r, ear.t - PILL_GAP)
            return listOf(subject, ear, capture)
        }

        /** Three equal pills in one row that stands on [b]. */
        private fun row(l: Float, r: Float, b: Float, gap: Float): List<Box> {
            val w = (r - l - 2 * gap) / 3
            val h = pillHeight(w)
            return List(3) { i -> Box(l + i * (w + gap), b - h, l + i * (w + gap) + w, b) }
        }

        // Picture on the left with the result under it; one column on the right: ambient, pills, MEASURE.
        private fun unfoldedLandscape(w: Float, h: Float, m: Metrics, x0: Float, y0: Float, x1: Float, y1: Float): Arrangement {
            val column = 220f
            val under = KEY_GAP + KEY_H + 32f + 190f        // scale, gap, result
            val pw = minOf(x1 - x0 - column - 30f, (y1 - y0 - under) * 4f / 3f)
            val picture = Box(x0, y0, x0 + pw, y0 + pw * 3f / 4f)
            val key = keyUnder(picture, x0, picture.r)
            val lower = key.b + 32f
            val result = Box(x0, lower, x0 + minOf(380f, pw * 0.52f), minOf(y1, lower + 190f))
            val detail = if (pw >= 730f) Box(picture.r - 320f, lower, picture.r, result.b) else null
            val cx = x1 - column
            val measure = Box(cx, y1 - 200f, x1, y1)
            return Arrangement(
                w, h, Posture.UNFOLDED_LANDSCAPE, m, picture, key, result, detail,
                ambient = Box(cx, y0, x1, y0 + 150f), pills = stack(cx, x1, measure), measure = measure,
                aux = Box(x0, lower, picture.r, y1),
            )
        }

        // Upright picture on the left with the result under it; a wider column on the right that also takes the table.
        private fun unfoldedUpright(w: Float, h: Float, m: Metrics, x0: Float, y0: Float, x1: Float, y1: Float): Arrangement {
            val column = 300f
            val under = KEY_GAP + KEY_H + 32f + 190f
            val pw = minOf(x1 - x0 - column - 30f, (y1 - y0 - under) * 3f / 4f)
            val picture = Box(x0, y0, x0 + pw, y0 + pw * 4f / 3f)
            val key = keyUnder(picture, x0, picture.r)
            val lower = key.b + 32f
            val result = Box(x0, lower, x0 + minOf(380f, pw), minOf(y1, lower + 190f))
            val cx = x1 - column
            val ambient = Box(cx, y0, x1, y0 + 150f)
            val measure = Box(cx, y1 - 200f, x1, y1)
            return Arrangement(
                w, h, Posture.UNFOLDED_UPRIGHT, m, picture, key, result,
                detail = Box(cx, ambient.b + 30f, x1, ambient.b + 200f),
                ambient = ambient, pills = stack(cx, x1, measure), measure = measure,
                // the strip under the picture is too low for a panel here; the column has the height
                aux = Box(cx, ambient.b + 30f, x1, y1),
            )
        }

        // Three columns across a short screen: picture; result above a row of pills; ambient above MEASURE.
        private fun foldedLandscape(w: Float, h: Float, m: Metrics, x0: Float, y0: Float, x1: Float, y1: Float): Arrangement {
            val column = 233f
            val middle = 330f
            val ph = minOf(y1 - y0 - KEY_GAP - KEY_H - 2f, (x1 - x0 - column - middle - 56f) * 3f / 4f)
            val picture = Box(x0, y0, x0 + ph * 4f / 3f, y0 + ph)
            val key = keyUnder(picture, x0, picture.r)
            val cx = x1 - column
            val mx0 = picture.r + 28f
            val mx1 = cx - 28f
            return Arrangement(
                w, h, Posture.FOLDED_LANDSCAPE, m, picture, key,
                result = Box(mx0, y0, mx1, y0 + 170f), detail = null,
                ambient = Box(cx, y0, x1, y0 + 115f),
                pills = row(mx0, mx1, y1, 19f),
                measure = Box(cx, y0 + 161f, x1, y1),
                aux = Box(mx0, y0, mx1, y1),
            )
        }

        // One column down a narrow screen: picture and scale across the full width; then the dividing
        // bar; then, beside the sidebar, which begins there: result, a row of pills, MEASURE.
        private fun foldedUpright(w: Float, h: Float, m: Metrics, x0: Float, y0: Float, x1: Float, y1: Float): Arrangement {
            val bar = 6f + m.divider + 12f                                        // gap, the dividing bar, gap
            val measure = Box(x0, y1 - 140f, x1, y1)
            val pills = row(x0, x1, measure.t - 20f, 19f)
            // scale, bar, result, gap, pills, gap, MEASURE
            val below = KEY_GAP + KEY_H + bar + 150f + 24f + pills[0].h + 20f + measure.h
            val full0 = m.edge                                                    // no sidebar beside the picture
            val pw = minOf(x1 - full0, (y1 - y0 - below) * 3f / 4f)
            val left = full0 + (x1 - full0 - pw) / 2f
            val picture = Box(left, y0, left + pw, y0 + pw * 4f / 3f)
            val key = keyUnder(picture, full0, x1)
            val divider = Box(0f, key.b + 6f, w, key.b + 6f + m.divider)
            return Arrangement(
                w, h, Posture.FOLDED_UPRIGHT, m, picture, key,
                result = Box(x0, key.b + bar, x1, key.b + bar + 150f), detail = null, ambient = null,
                pills = pills, measure = measure,
                aux = Box(x0, key.b + bar, x1, y1),                               // from the line the result begins on
                divider = divider,
            )
        }
    }
}
