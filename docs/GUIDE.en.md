# RouteCheck quick guide

Under **Grading and timing → Answer field limits**, set the number of reveals and edits allowed per field. Leave a setting blank for unlimited use. **0** disallows that action. The first saved entry does not count as an edit. Once a limit is reached, that action becomes unavailable. Coordinates for a repeated point share counters across the entry and review views. Set separate visibility durations for typed characters and full answer reveals. Both default to 2 seconds. With identical edits blocked, repeating the same answer empties and locks the field and records a violation. Learners can request an extra edit using the key button. Scan their incident QR and issue a signed unlock QR to allow one edit for that field. Reveal counts stay in effect.

RouteCheck is the session leader’s workspace. RouteWrite is the learner’s workspace. Use **Settings → Interface language** in RouteCheck, or choose **English** under **About** on the RouteWrite start screen or before starting the task.

## For session leaders

1. Choose **Create → New card**, give the card a unique name, name its route legs and enter the correct answers. If a new or imported card or copy has the same name as another card, RouteCheck adds a number. On a phone, the card and group selectors and the Create button are above the bottom navigation. Both lists are grouped by status. On a phone, use the arrows or swipe sideways to switch sections. Scroll inside the menu to see more entries in a section. Use **Back** or swipe right from the left side of the content to return to your previous view. Tap outside a list or tap its selector again to close it. Use eight consecutive digits for coordinates, degrees for grid bearings, and metres for distances.
2. In **Grading and timing**, set the duration, tolerances, points and grading method for this card. **Overview** and **Results** use the selected method: proficiency (AP / DA / NA), the 10-point scale, both, or percentages. Select **Share card with grading settings** to send a password-protected copy to a colleague.
3. To reuse a card, choose **Create → New group session**, enter the group and select **Create session**. The session starts with the card defaults. Adjust grading, time or other settings for this group before publishing. Each session has its own QR, results and incidents. Find it under the card in **All tasks**. Under **Learner tools**, choose whether learners may use the built-in calculator and the paper card view. Test your active card with **Learner view → Simulation QR for phone**. The simulation uses the desktop layout when opened on a computer and the phone layout when scanned on a phone. After confirming that you want to start a new task, the simulation returns to RouteWrite’s start screen. **Scan QR** reopens the practice card.
4. Publish the task and show its QR code. Use **Receive submissions** to scan learners’ submission QRs. If the browser blocks access to the camera, allow it in browser or device settings and choose **Resume**. You can also use **Read from image**. In **Results**, select a cell to compare the submitted and correct answers. Download CSV results or save a workspace backup. On iPhone or iPad, choose **Save to Files** in the system menu after selecting **Download backup**. If this device lacks the task keys, expand **Awaiting processing** to import the original backup or transfer the encrypted codes to the device with the keys. Importing a backup retries the saved codes.
5. To give feedback, select **Show result to learner** for one submission or **Present results** to display QR codes in turn.

In a completed field, use the eye icon to reveal the answer or the pencil icon to edit it. The field stays the same size in both modes.

While the submission QR is valid, a learner can select **Request to edit submission**. Scan the request QR in **Receive submissions**, open **Permissions**, select **Allow editing the submission**, and show the permission QR. The Permissions view records requests and when permission was issued. Incident records are kept in the Violations view. The learner scans it in the original browser and has three minutes to edit. Scanning the replacement submission updates the result for that attempt.

The privacy policy opens within the RouteCheck workspace from **About** or the footer. The header, navigation and footer stay available.

## For learners

1. Scan the session leader’s task QR code. Complete the tutorial and enter your name, group or course, school, and session leader.
2. Complete the card and choose **Review card** before submitting. If enabled for your task, the calculator opens beside the card on a computer and full screen on a phone.
3. Show your submission QR code to the session leader. You have three minutes to review. Generating a submission QR removes your local answers and starts a ten-minute QR window. After time runs out, reopen the same task to submit your saved answers.
4. When the session leader displays your result QR, choose **Scan result QR** on your submission screen and scan it on the phone and browser you used for the task. The summary closes ten minutes after it is first opened in that browser.

Open **About → Privacy policy** to read the policy inside RouteWrite. On a previously loaded device you can open it offline. The line under the header shows connection status: green is online, and red is offline.

[Public privacy policy](https://cadet-tools.github.io/RouteCheck/privacy-en.html)

For troubleshooting, open **About**, tap its heading five times and choose **Download activity log** on each device. The log keeps up to 1,000 actions. Matching task IDs and package references help correlate events across devices, and key status shows whether decryption and signing are available. Earlier log entries are kept with the information they originally recorded.

The full report also lists the current browser and storage state, card settings, key validity and whether the device can decrypt each queued QR code. This check leaves the queue and results in place.
