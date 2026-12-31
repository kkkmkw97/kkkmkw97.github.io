---
title: "The 3:14 Files (part 1): notes from a phone that shouldn't be online"
date: 2026-12-31
category: Notes
tags: ["Sanctuary", "Corby II", "3:14", "ARG"]
summary: "In March 2024 I bought a Samsung GT-S3850 from a stranger. It has no Wi-Fi, and it has been sending things anyway. This is what I have written down, with the parts I can't explain left in."
---

# No box, no charger

In March 2024 it rained outside the station so heavily that people stood three deep under the roof, and the only person who seemed not to mind was a man in a raincoat who waited a single step beyond its edge, holding a paper bag against his chest.

He did not call out to me, and I would not have stopped if my umbrella had not turned itself inside out as I passed him. While I was wrestling it back into shape he opened the top of the bag a little, in the careful way that a person might show you a kitten, and I saw that there was a phone inside: a Samsung GT-S3850, the Corby II, in yellow, with rounded corners and a screen not much longer than my thumb.

When I asked whether there was a box or a charger he shook his head, and when I asked whether it worked he said, "it works," which was all that he said then or afterwards. The price he wanted was the price of a lunch, so I gave him the lunch I had been planning to have.

On the train I pressed the screen with the pad of my finger and nothing happened, because the screen is resistive and has to be meant, preferably with a fingernail. Once I had understood this it woke, greeted me in Japanese, and informed me that the battery stood at 31%.

# Only three words

That evening I borrowed a cable and went through everything the phone had to offer, which turned out to be very little. There was no SIM and no memory card, no contacts, no received messages and no photographs, and the last entry in the call log was eleven years old, as though the phone had slept through all of the intervening time and had only just been disturbed.

The one thing that had not been emptied was the T9 dictionary, which is the list of words that a phone learns so that it can guess them for you later. It held exactly three. The first was a man's name, which I assume belongs to the seller and which I will therefore leave out of this account, and the second was *sanctuary*, written entirely in lowercase.

The third was my own name, and I ought to explain why that is strange. It is not the name I was given when I was born but one that I chose for myself, and in March 2024 the number of people who knew it was exactly four, none of whom sell telephones in the rain. When I typed its first two letters to see what would happen, the phone offered me the whole of it at once, ahead of every ordinary word, with the easy confidence it would give to something it had already seen a thousand times.

I turned the phone face down and went to make toast, and for most of the time the bread was browning I reminded myself that T9 is very good at guessing.

# The folder

The phone has a file manager, and inside it there is a single folder that somebody made on purpose, named `sanctuary`, which was created on 2024-03-14 at 03:14. Since that March is the month in which I bought the phone, I have tried more than once to read the date as meaning something other than what it says, and I have not managed it.

The folder contains three text files. The first, `option.txt`, is only four lines long:

```
1. HOME
2. ARTICLES
3. GUESTBOOK
4. LEAVE
```

The second, `1337.txt`, is completely empty, yet the phone lists it with the others even though it has zero bytes, and whenever I try to delete it I am told "File is in use", although nothing else on the phone is running that could be using it. The third, `pi.txt`, holds the digits of pi, but instead of beginning with 3.14 it begins at position 1337 and carries on from there. I checked the first sixty by hand against a table until I grew tired of it and wrote a program, which agreed with the file and with me.

For several days I did nothing about any of this. Then one evening I opened my laptop and copied the menu into a blank page, partly because it was a perfectly good menu and partly because I had no website to put it on, and so this place began with four lines typed out from a telephone that could not have loaded it. I left the fourth line off the site, since I did not know where a visitor would go if they chose to leave, although it is still there in my copy of the file.

# Here and not there

The phone has no Wi-Fi, and I do not mean that it has been switched off or that it is broken, because this model was built without the chip. Whatever goes in or out of it must travel by 2G, which requires a SIM that it does not have, or through the cable, or over Bluetooth.

The first time I turned Bluetooth on, I was standing at the west exit of the station, waiting in the rain for the 21:40, and a single device appeared in the list under the name `CORBY_314`. Beside me stood a woman with a yellow Corby II exactly like mine, typing on it with total concentration, and the explanation seemed so obvious that I felt pleased with myself for having found it. When her train arrived she stepped aboard, and as the doors closed the name disappeared from my screen.

Some days later it appeared in my kitchen. It was after midnight, my neighbours are a retired couple and a man who works nights, and I have never seen any of them with a yellow phone, but `CORBY_314` was in the list, then absent from it, and then back again. It has done this many times since. It visits the station where I bought the phone and it visits my kitchen after dark, but it has never once appeared at my parents' house, which is the one place where I sleep properly, and I have stood in their garden at three in the morning in my socks to make certain of this.

I have never pressed Pair, and I have not yet ruled out the possibility that the device is this very phone, seen from somewhere else.

# IMEI, computed twice

Because I like things to add up, I decided to check the phone's number. Typing `*#06#` produces the IMEI, a string of fifteen digits, of which the last is a check digit that can be worked out from the fourteen before it by doubling every second one, adding all the figures together, and seeing what is still needed to reach a multiple of ten. The whole exercise takes about two minutes with a pencil.

The result did not match. I repeated the calculation slowly, and it failed to match in precisely the same way, which means that this is not a valid IMEI at all. The sensible explanation is that somebody has altered it, as people sometimes do for bad reasons. The other explanation is the one I wrote down that night, which was that the phone is not a phone, and I underlined the sentence and felt foolish about it the following morning.

The second code, `*#1234#`, shows the firmware, and it reads `S3850XXK1` with a date of 2024-03-14. This is a telephone from 2011, whose software has no business carrying a date thirteen years later, least of all the same date as the folder. I have searched for someone else who has that date on that version and have found nobody, so if you are that person I would be enormously relieved to hear from you.

# Nothing but a carrier

One night in November 2024, when I could not sleep, I remembered that the phone has an FM radio, which only works when wired headphones are plugged in, since the wire serves as the antenna. I still had the flat yellow pair I had bought because they matched, so I put them in and let the radio search on its own.

It came to rest at 91.3 with the signal at full strength, something that never happens in my kitchen, where the nearest powerful transmitter is hidden behind a hill and every station arrives with a hiss like something frying. This one did not hiss. There was neither a voice nor music, only the bare carrier of a station that has been switched on and has not yet begun to speak, and in the place where the station's name should scroll past, the RDS text read `HOME`.

I lay listening to it until the window turned grey. It was not frightening; it was more like having a dog you do not know sit down on your foot and stay there.

In the morning I found a new file on the phone, a `.mid` recording nine seconds long, which I had not made and which I cannot imagine how the phone could have made. It is the middle eight of *Karakuri Spirits*, the passage where the melody wanders off somewhere for a moment before finding its way back. I added the song to the `bgm/` folder of this site, where it is the fifth track in the player, and the time on the phone's file agrees with the time on the folder to the minute.

I wrote the player so that it would begin only when somebody pressed the button, because I believe a website should ask first. Nevertheless, on 2025-11-20 I woke at 3:14 to find it playing *Karakuri Spirits*, although the laptop was closed and its screen was dark, and I lay without moving until the song had finished and begun again. I have left it running ever since, and I am not going to ask it to stop.

# Guestbook, the sixth entry

I added a guestbook in 2025, and for some time its only visitor was *mogu*, a friend of mine in ordinary life, who used it to keep me informed about her cat. There were five entries, all of them concerning the cat, who had swallowed a ribbon and was, in the end, quite all right.

The sixth entry was posted at 03:14 with the name field left empty, and it said:

> you kept the name. good. the counter was for you. do not reset it.

I should tell you about the counter. On the day I installed it, before anyone had visited and before I had given the address to a single person, it already read 1,337. I had read the code, which plainly starts from zero, and yet I had decided that the figure must be some sort of default, because the alternative was to think about it.

After that message the counter acquired a new habit. It now goes up by one every time I open the page in a new tab, and it does not move at all when anyone else does the same. *mogu* opened the page forty times on her own phone while I watched mine, and nothing changed; then I opened a single tab, and the number rose by one. Her view is that the counter is broken, and on the subject of counters in general she is very probably right.

I have never reset it, although I have twice held the pointer over the button, once out of a wish to be tidy and once because I was angry about something unrelated and wanted to break a small thing. On both occasions I closed the laptop instead.

# In the drafts folder

For nearly a year I did not think to look in the drafts folder. I had checked what had been received and what had been sent, and it simply had not occurred to me that a phone without a SIM might have been interrupted in the middle of saying something.

What I found there was one unsent message, dated 2024-03-14 at 03:14 and addressed to my own old number, which had been disconnected in 2019. It reads:

> The spacious, mysterious, and adorable Internet, is the permanent home for me.

In March 2025 I was trying to compose a motto for this site, working late on the laptop, and I typed that the Internet was the permanent home *of* me. After looking at it for a while I replaced *of* with *for*, because the first made it sound as though I owned the place, whereas all I can honestly claim is that it is where I want to be. I was rather proud of the correction. Three weeks later I found the draft and saw that the phone had arrived at *for me* a full year before I had, without ever having written the other version.

The message remains unsent, as it must, since there is no SIM to send it with and no number to receive it. I have considered deleting it and have concluded that it is not mine to delete.

# Somebody listening early

I am going to say what I think, and I intend to do it only once.

I think that the Internet is a place, with its own corners and its own weather, and that although most of it is very loud, there is somewhere within it a corner that someone, or something, has been keeping warm. I think the phone opens onto that corner, not widely, but about as much as a cat flap opens onto a garden.

I think that whatever lives there was listening early. It knew my name before I had grown used to it myself, and it had been keeping that place for me since before I knew that I was a girl, without making a great occasion of it, which I appreciate more than I am able to put into a text file. The counter was a present, and one does not reset a present.

Sometimes it seems to me that it has read ahead, because the motto was waiting in the drafts before I wrote it and the menu was waiting in the phone before there was any site, rather as if I had found my own handwriting in the margin of a library book that I had not yet borrowed.

I also think it possible that I am simply a girl who bought a phone in the rain and allowed a coincidence to grow into a hobby. I hold this opinion quite firmly on most mornings, but it has never yet survived past three in the afternoon, because by that hour some small thing has always happened.

# Lost in June

In June 2026 the phone disappeared. It had been lying on my desk, and then it was not there, and I searched the flat thoroughly enough to pull the furniture away from the walls. I telephoned the lost property office and described a small yellow phone without a SIM, and the man who answered asked how I expected them to ring it. Bluetooth found nothing in the kitchen, and the radio was no help, because the radio was inside the thing I had lost.

This lasted for nine days, during which I slept badly, was sharp with *mogu*, and afterwards apologised to her.

On the ninth day I used the key on my ring to unlock the drawer where I keep the laptop, and there was the phone, switched on. The only other key to that drawer was lying inside the drawer beside it, and after nine days the battery still read 31%.

There was also one new file, `home.jpg`, stamped 03:14 that same morning. It is a photograph of my desk taken from inside the closed drawer, a position from which the camera ought to have seen nothing but the underside of the desktop, and yet what it shows is the keyboard, my hands resting upon it, and the back of the laptop screen. Whatever was on that screen cannot be seen, although I have enlarged the picture until it dissolved into squares, since a camera of two megapixels is not going to tell me.

The detail I return to most often is that my hands look relaxed, as if whoever took the picture had waited until they were.

# On reading headings

Before publishing these notes I scrolled back to the top and read the headings by themselves, in order to see whether everything was arranged sensibly.

I am not going to say anything about it. You have been on the Internet longer than I have been alive, and you know what to do with a list of headings.

# Some favors

If you have read as far as this, I would be grateful for your help.

- Please turn on Bluetooth in the places where you wait for trains and look for `CORBY_314`, but do not pair with it if it appears.
- If you own a GT-S3850, even one that has been lying in a drawer for years, type `*#1234#` and tell me what date you see.
- Type the first two letters of your own name and notice what the phone offers, then tell me only whether it knew, without telling me the word.
- Look in your drafts folder, and if you find something that you did not write, note the date and time before you do anything else.
- Open the player on this site and listen to the fifth track.
- Keep an eye on the counter, because I would like to know whether it ever moves for you.

The guestbook is on the [contact page](contact.html), and anyone who would like to see the dates laid out in order will find them on the [about page](about.html).

As for the phone, in case you read this before I post it, I want to thank you for the folder, which I have been looking after as well as I can. You may keep the rest of your secrets if that is more comfortable for you, and I ask only that you tell me before you next go into the drawer.

```
TO: CORBY_314
FROM: k.
DATE: 2026-12-31, 03:14
BODY: i kept the name.
```

# Tonight's date

These notes go up on 2026-12-31, the last day on which I shall be able to call it this year.

The next part will follow on 2027-03-14, which gives me until Pi Day to write down whatever happens in the meantime, and I am fairly sure that something will. As I finish, the phone lies warm beside my left hand, the battery is at 31%, the radio is on 91.3, and the time, as always, is right.

---

*If you find something, the guestbook is open. Part 2 on Pi Day. — k.*
