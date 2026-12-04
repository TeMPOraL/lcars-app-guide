package app.tricorder.ui

import android.content.Context
import android.graphics.Paint
import android.graphics.Typeface

/**
 * The style in one place: palette, frame treatments and type. No other file names a colour.
 * The meanings follow the owner's LCARS rulebook as distilled in docs/LCARS-BRIEF.md: a colour
 * means one thing everywhere, and yellow and red are reserved for caution and warning. The frame
 * keeps to that too: it has one colour for its own structure ([FRAME]) and takes a meaning colour
 * only where a block says something ([FACT], orange for the view in use, yellow for a caution).
 * It used to hand its blocks the pastels in turn so that neighbours differed, which put tan,
 * lilac and blue on blocks where they meant nothing (the owner, 2026-11-26: "annoying rainbow
 * with no sense of semantic meaning").
 */
object Lcars {
    const val BLACK = 0xFF000000.toInt()
    /** Measured values, and state words that report what is. */
    const val TAN = 0xFFFFCC99.toInt()
    /** Focus: MEASURE and the sidebar block in use. */
    const val ORANGE = 0xFFFF9900.toInt()
    /** Asked for but not yet true: CLOSER, a pending command, a countdown. */
    const val SKY = 0xFF99CCFF.toInt()
    /** Fixed references and structure; the setup controls. */
    const val BLUE = 0xFF9999FF.toInt()
    /** Labels and units. */
    const val LILAC = 0xFFCC99CC.toInt()
    /** Means nothing by itself: the instrument's own parts (the frame, DIAG). */
    const val STEEL = 0xFF8899CC.toInt()
    /** The frame's structure: elbows, bars, the title, a sidebar block at rest. */
    const val FRAME = STEEL
    /** A frame block that states what is (subject, facing, clock, link): the colour of measured and current state. */
    const val FACT = TAN
    /** Caution, and nothing else. */
    const val YELLOW = 0xFFFFCC33.toInt()
    /** Warning, and nothing else. Nothing in the app uses it yet. */
    const val RED = 0xFFFF5555.toInt()
    /** Disabled, no data, not applicable. */
    const val DIM = 0xFF8E7E8E.toInt()
    /** Unlit segments, the quiet alert band, the body of a disabled pill. */
    const val OFF = 0xFF2B2330.toInt()
    const val HAIR = 0xFF3A2F3A.toInt()
    const val WHITE = 0xFFF5ECE0.toInt()
    /** Marks and small print on the thermal picture: white with a dark halo, legible on any ramp colour. */
    const val MARK = 0xFFFFFFFF.toInt()

    /**
     * Whose mark it is, on the timeline and nowhere else: blue, orange, teal, pink, lime, purple.
     * Data colours, stronger than the frame's pastels so they are not taken for one of the
     * meanings above. Six, so that each of the first six people has a colour of their own; chosen
     * so that any two are well apart to normal colour vision on black (the dataviz palette
     * validator's normal-vision check with all pairs in play: worst pair 17.5, floor 15).
     * They are NOT safe for colour-blind viewing: the first version was (three colours only),
     * and the owner dropped that requirement on 2026-11-26. The shape of a mark (ui/SeriesMark)
     * still differs per person, which is what the rulebook's "colour is never the only carrier" asks.
     */
    val SERIES = intArrayOf(
        0xFF3B8BF0.toInt(), 0xFFEE6A22.toInt(), 0xFF12A594.toInt(), 0xFFF486C2.toInt(), 0xFFC2D92E.toInt(), 0xFF7D42D6.toInt(),
    )

    /** How bright the frame is. Data colours never go through this. */
    enum class Treatment { NIGHT, DAY }

    /** [a] moved the fraction [k] of the way to [b], per channel. */
    fun mix(a: Int, b: Int, k: Float): Int {
        fun ch(shift: Int): Int {
            val x = (a shr shift) and 0xFF
            val y = (b shr shift) and 0xFF
            return Math.round(x + (y - x) * k).coerceIn(0, 255)
        }
        return (0xFF shl 24) or (ch(16) shl 16) or (ch(8) shl 8) or ch(0)
    }

    /** The fill of a frame block: the colour itself by day; at night nearly dark, keeping a trace of the hue. */
    fun chrome(colour: Int, t: Treatment): Int =
        if (t == Treatment.DAY) colour else mix(mix(colour, BLACK, 0.86f), OFF, 0.55f)

    /** Text on a frame block. */
    fun chromeInk(t: Treatment): Int = if (t == Treatment.DAY) BLACK else 0xFFA596A5.toInt()

    /** The body of a pill that is available but not the selected or primary one; its label takes the colour. */
    fun idle(colour: Int): Int = mix(colour, BLACK, 0.72f)

    @Volatile private var bold: Typeface? = null
    @Volatile private var semi: Typeface? = null

    /** Antonio 700: values, text on frame blocks, pill labels. */
    fun bold(context: Context): Typeface = bold ?: antonio(context, 700).also { bold = it }

    /** Antonio 600: labels, units, small print. */
    fun semi(context: Context): Typeface = semi ?: antonio(context, 600).also { semi = it }

    /** One variable font file (bundled under the SIL Open Font License, see assets/fonts) gives both weights. */
    private fun antonio(context: Context, weight: Int): Typeface = try {
        Typeface.Builder(context.assets, "fonts/Antonio.ttf").setFontVariationSettings("'wght' $weight").build()
    } catch (e: Throwable) {
        Typeface.create("sans-serif-condensed", Typeface.BOLD)
    }
}

/**
 * Sets [size] and shrinks it until [text] fits [maxWidth], so text never runs out of its box.
 * Measured again after each step: glyph widths are rounded to whole pixels, so a long line shrunk
 * in one proportional step can still come out a few pixels too wide (seen on the phone, where a
 * note lost half of its last letter).
 */
fun Paint.fit(text: String, size: Float, maxWidth: Float) {
    textSize = size
    repeat(4) {
        val w = measureText(text)
        if (w <= maxWidth || w <= 0f) return
        textSize *= maxWidth / w
    }
    textSize *= 0.98f
}
