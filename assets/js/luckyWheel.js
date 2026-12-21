function getCurrentRotation(el) {
  var st = window.getComputedStyle(el, null);
  var tm = st.getPropertyValue("-webkit-transform") ||
           st.getPropertyValue("-moz-transform") ||
           st.getPropertyValue("-ms-transform") ||
           st.getPropertyValue("-o-transform") ||
           st.getPropertyValue("transform") ||
           "none";
  if (tm != "none") {
    var values = tm.split('(')[1].split(')')[0].split(',');
    /*
    a = values[0];
    b = values[1];
    angle = Math.round(Math.atan2(b,a) * (180/Math.PI));
    */
    //return Math.round(Math.atan2(values[1],values[0]) * (180/Math.PI)); //this would return negative values the OP doesn't wants so it got commented and the next lines of code added
    var angle = Math.round(Math.atan2(values[1],values[0]) * (180/Math.PI));
    return (angle < 0 ? angle + 360 : angle); //adding 360 degrees here when angle < 0 is equivalent to adding (2 * Math.PI) radians before
  }
  
  return 0;
}

// Function to get a random rotation between 0 and 360 degrees
function getRandomRotation() {
  return Math.random() * 360;
}

// Function to get a rotation to .circle span
function getRotationToSpan(number) {
  return 360 / 8 * Math.abs(number - 7);
}

// Create Spin to Element
const useSpin = (container) => {
  const circle = container.querySelector('.circle');
  // from the test, I change the starting rotation from 0
  // default start number 7, now I set start number to Random(1, 7)
  const randomStartNumber = Math.floor(Math.random() * 7) + 1; // between 1 and 7
  circle.style.transform = `rotate(${getRotationToSpan(randomStartNumber)}deg)`;
  
  const arrow = container.querySelector('.arrow');

  let latestRotation = getCurrentRotation(circle);
  
  // Function to handle the spinning animation
  function spin(button = undefined) {
    // Config
    const direction = 1; // 1 (left) or -1 (right)
    const duration = 10;
    const fakeSpinCount = 4;

    // Calculate rotation degree
    const randomRotation = getRandomRotation();
    const fakeSpinRotation = fakeSpinCount * 360;
    const nextRotation = (randomRotation + fakeSpinRotation) * direction;
    latestRotation += nextRotation;

    // If spin() call with HTML.Element, set disabled status
    if (button) {
      button.disabled = 'disabled';
    }

    // Set animation to circle; Start spin by rotate()
    circle.style.transition = `transform ${duration}s cubic-bezier(0.25, 0.1, 0.25, 1)`;
    circle.style.transform = `rotate(${latestRotation}deg)`;

    // Wait, while transform is running (duration)
    setTimeout(() => {
      // Remove animation from circle
      circle.style.transition = '';
      
      // If spin() call with HTML.Element, remove disabled status
      if (button) {
        button.removeAttribute('disabled');
      }

      // Calculate the closest number to the arrow's rotation
      const spans = circle.querySelectorAll('span');
      const arrowRotation = -arrow.getBoundingClientRect().top + latestRotation;
      let minDifference = Infinity;
      let closestNumber;

      spans.forEach((span) => {
        const spanRotation = -span.getBoundingClientRect().top + latestRotation;
        const difference = Math.abs(spanRotation - arrowRotation);
        if (difference < minDifference) {
          minDifference = difference;
          closestNumber = span.textContent;
        }
      });

      console.log('Closest number:', closestNumber);
    }, duration * 1000);
  }
  
  return {
    spin,
  }
}

const { spin } = useSpin(document.querySelector('.spin-container'));