/*******************************************************
 * Functionalities of the drag and sort list
 * 
 * @author (Anyanwu Benedict Chukwuemeka)
 * @version (v0.01)
 *******************************************************/


    // DEFINITIONS

        let customDragPreview = null;
        let dragOffsetX = 0;
        let dragOffsetY = 0;
        let autoDragScrollInterval = null;



    // INITIALIZATION

        // Initizlize the list structure
        function initApp()
        {
            let struct = ``;

            // Generate a random number of cards
            for(let d = 0; d < 10; d++)
            {
                const pos = d + 1;
                struct +=
                `
                    <li class="card dragElem">
                        <div class="handle dragHndl" draggable="true">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="icon">
                                <path d="M32 288c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 288zm0-128c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 160z"></path>
                            </svg>
                        </div>
                        <div class="ctnt">
                            <div class="pfp">
                                <img src="images/image.png" alt="image" class="img">
                            </div>
                            <div class="det">
                                <h3 class="mjr">Person ${pos}</h3>
                                <p class="mnr">Rank #${pos}</p>
                            </div>
                        </div>
                    </li>
                `;
            }

            // Define the base for the list
            const base = document.createElement("div")
            base.className = "base";
            base.innerHTML = 
            `
                <div class="hdr">
                    <h1 class="title">Drag & Sort List</h1>
                    <h4 class="topic">Drag any of the cards below to re-order the list</h4>
                </div>
                <div class="bdr">
                    <ul class="box dragDragCntnr">${struct}</ul>
                </div>
            `

            // Insert the base into DOM
            document.body.insertAdjacentElement(`afterbegin`, base);

            // Attach listeners
            addDragAndSortListEventListeners();
        }

        window.addEventListener("load", initApp);



    // FUNCTIONALITIES

        // Update Ranks after dragging
        function updateRanks()
        {
            document.querySelectorAll(".dragElem").forEach((card, i) => 
            {
                card.querySelector(".mnr").textContent = `Rank #${(i + 1)}`;
            });
        }

        // Attaches Listeners to elements responsible for dragging
        function addDragAndSortListEventListeners()
        {
            const draggables = document.querySelectorAll('.dragElem');
            const dragHandlers = document.querySelectorAll('.dragHndl');
            const containers = document.querySelectorAll('.dragDragCntnr');

            // Remove any old/pre-existing listeners
            draggables.forEach((draggable) => 
            {
                if(draggable.dragStartAction)
                {
                    draggable.removeEventListener('dragstart' , draggable.dragStartAction);
                }
                if(draggable.dragEndAction)
                {
                    draggable.removeEventListener('dragend' , draggable.dragEndAction);
                }
            });
            draggables.forEach(draggable => 
            {
                const dragStartAction = (e) => 
                {
                    // Remove Default drag preview
                    const transparentImage = new Image();
                    transparentImage.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
                    transparentImage.style.opacity = "0";
                    e.dataTransfer.setDragImage(transparentImage, 0, 0);

                    // Create Custom Drag Preview
                    const rect = createCustomDragPreview(draggable);
        
                    // Calculate touch offset relative to the element
                    dragOffsetX = e.clientX - rect.left;
                    dragOffsetY = e.clientY - rect.top;

                    // Add dragging class
                    draggable.classList.add('dragging');
                    document.querySelectorAll(".dragElem:not(.dragging)").forEach((elem) => 
                    {
                        elem.classList.add("notDragging");
                    });
                }

                const dragEndAction = () => 
                {
                    draggable.classList.remove('dragging');
                    document.querySelectorAll(".dragElem:not(.dragging)").forEach((elem) => 
                    {
                        elem.classList.remove("notDragging");
                    });
                }
            
                draggable.addEventListener('dragstart', dragStartAction);
                draggable.dragStartAction = dragStartAction;

                draggable.addEventListener('dragend', dragEndAction);
                draggable.dragEndAction = dragEndAction;
            });

            
            dragHandlers.forEach((handle) => 
            {
                if(handle.onTouchDragStart)
                {
                    handle.removeEventListener('touchstart' , dragHandlers.onTouchDragStart);
                }
            });
            dragHandlers.forEach((handle) => 
            {
                handle.addEventListener('touchstart' , onTouchDragStart, { passive: false });
                handle.onTouchDragStart = onTouchDragStart;
            });


            containers.forEach((container) => 
            {
                if(container.dragEnterAction)
                {
                    container.removeEventListener('dragenter' , container.dragEnterAction);
                }
                if(container.dragOverAction)
                {
                    container.removeEventListener('dragover' , container.dragOverAction);
                }
            });
            containers.forEach(container => 
            {
                const dragEnterAction = (e) => 
                {
                    e.preventDefault();
                }

                const dragOverAction = (e) => 
                {
                    e.preventDefault();

                    const afterElement = getDragAfterElement(container, e.clientY);
                    const draggable = document.querySelector('.dragElem.dragging');

                    if (afterElement == null)
                    {
                        container.appendChild(draggable);
                    }
                    else
                    {
                        container.insertBefore(draggable, afterElement);
                    }
                }
            
                container.addEventListener("dragenter", dragEnterAction);
                container.dragEnterAction = dragEnterAction;

                container.addEventListener('dragover', dragOverAction);
                container.dragOverAction = dragOverAction;
            });

            
            document.addEventListener('dragover', updatePreviewPosition);
            document.addEventListener('dragend', removeCustomDragPreview);
            addTouchEventListeners();
        }
        
        // Update position as the drag happens
        function updatePreviewPosition(e)
        {
            if(customDragPreview)
            {
                customDragPreview.style.top = `${e.clientY - dragOffsetY}px`;
                customDragPreview.style.left = `${e.clientX - dragOffsetX}px`;
            }
        };


        // Create a custom drag Preview
        function createCustomDragPreview(element)
        {
            // Get the bounding rectangle of the element
            const rect = element.getBoundingClientRect();
            dragOffsetY = element.clientY - rect.top;
            dragOffsetX = element.clientX - rect.left;

            // Create the custom drag preview
            customDragPreview = element.cloneNode(true);
            customDragPreview.innerHTML = element.innerHTML;

            customDragPreview.removeAttribute('draggable');
            customDragPreview.classList.remove('dragElem');
            customDragPreview.classList.add('card', 'dragPreview');

            customDragPreview.style.width = `${rect.width}px`;
            customDragPreview.style.height = `${rect.height}px`;

            document.body.appendChild(customDragPreview);

            return rect;
        }

        // Removes custom drag preview
        function removeCustomDragPreview()
        {
            if(customDragPreview)
            {
                customDragPreview.remove();
                customDragPreview = null;

                document.addEventListener('dragover', updatePreviewPosition);
                document.addEventListener('dragend', removeCustomDragPreview);
                updateRanks();
            }
        }

        // Gets the postion of the closest element being dragged over
        function getDragAfterElement(container, y)
        {
            const draggableElements = [...container.querySelectorAll('.dragElem:not(.dragging)')]
    
            return draggableElements.reduce((closest, child) => 
            {
                const box = child.getBoundingClientRect()
                const offset = y - box.top - box.height / 2;
    
                if (offset < 0 && offset > closest.offset)
                {
                    return { offset: offset, element: child };
                }
                else
                {
                    return closest;
                }
            }, { offset: Number.NEGATIVE_INFINITY }).element;
        }

        // Add touch listeners for dragging the list cards
        function addTouchEventListeners() 
        {
            document.addEventListener('touchmove', onTouchDragMove, { passive: false });
            document.addEventListener('touchend', onTouchDragEnd, { passive: true });
        }

        // Dragging has started on mobile/touch devices
        function onTouchDragStart(event) 
        {
            const touch = event.touches[0];
            const targetElement = event.target.closest(".dragElem");
        
            // Ignore if not a draggable element
            if (!targetElement) return; 
        
            const rect = createCustomDragPreview(targetElement);
        
            // Calculate offsets
            dragOffsetX = touch.clientX - rect.left;
            dragOffsetY = touch.clientY - rect.top;
        
            // Update custom preview position
            customDragPreview.style.left = `${touch.clientX - dragOffsetX}px`;
            customDragPreview.style.top = `${touch.clientY - dragOffsetY}px`;
        
            // Add dragging class for styling
            targetElement.classList.add('dragging');
            document.querySelectorAll(".dragElem:not(.dragging)").forEach((elem) => 
            {
                elem.classList.add("notDragging");
            });
        
            // Prevent default behavior
            event.preventDefault();
        }
        
        // User is dragging (Dragging is in motion) on mobile/touch devices
        function onTouchDragMove(event) 
        {
            if (customDragPreview) 
            {
                const touch = event.touches[0];
        
                // Update custom preview position
                customDragPreview.style.left = `${touch.clientX - dragOffsetX}px`;
                customDragPreview.style.top = `${touch.clientY - dragOffsetY}px`;
        
                // Simulate dragover
                const container = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.dragDragCntnr');
        
                if (container) 
                {
                    const afterElement = getDragAfterElement(container, touch.clientY);
                    const draggable = document.querySelector('.dragElem.dragging');
        
                    if (afterElement == null) 
                    {
                        container.appendChild(draggable);
                    } 
                    else 
                    {
                        container.insertBefore(draggable, afterElement);
                    }
                }

                // Handle auto-scrolling
                handleAutoScroll(touch, container);
        
                // Prevent scrolling
                event.preventDefault();
            }
        }
        
        // Dragging has stopped on mobile/touch devices
        function onTouchDragEnd() 
        {
            clearInterval(autoDragScrollInterval);
            autoDragScrollInterval = null;

            removeCustomDragPreview();
        
            // Remove dragging and not-dragging classes
            document.querySelectorAll(".dragElem").forEach((elem) => 
            {
                elem.classList.remove("dragging", "notDragging");
            });
        }

        // Auto scrolls for when cursor is close to the top/bottom of viewport (Mobile)
        function handleAutoScroll(touch) 
        {
            const edgeThreshold = 75; // Distance from edges to trigger scrolling
            const scrollSpeed = 100;   // Pixels per frame
            const { clientX, clientY } = touch;
        
            // Find the closest scrollable container
            const scrollableElement = findScrollableElement(clientX, clientY);
        
            if (!scrollableElement) 
            {
                clearInterval(autoDragScrollInterval);
                return;
            }
        
            const rect = scrollableElement.getBoundingClientRect();
        
            // Clear previous interval if any
            clearInterval(autoDragScrollInterval);
        
            if (clientY - rect.top < edgeThreshold) 
            {
                // Near the top edge of the scrollable element
                autoDragScrollInterval = setInterval(() => 
                {
                    scrollableElement.scrollTop -= scrollSpeed;
                }, 16); // Approx 60 FPS
            } 
            else if (rect.bottom - clientY < edgeThreshold) 
            {
                // Near the bottom edge of the scrollable element
                autoDragScrollInterval = setInterval(() => 
                {
                    scrollableElement.scrollTop += scrollSpeed;
                }, 16); // Approx 60 FPS
            } 
            else if (clientX - rect.left < edgeThreshold) 
            {
                // Near the left edge (for horizontal scrolling)
                autoDragScrollInterval = setInterval(() => 
                {
                    scrollableElement.scrollLeft -= scrollSpeed;
                }, 16);
            } 
            else if (rect.right - clientX < edgeThreshold) 
            {
                // Near the right edge (for horizontal scrolling)
                autoDragScrollInterval = setInterval(() => 
                {
                    scrollableElement.scrollLeft += scrollSpeed;
                }, 16);
            } 
            else 
            {
                // Stop auto-scrolling if not near any edge
                clearInterval(autoDragScrollInterval);
            }
        }
        
        // Finds the scrollable parent or defaults to document window
        function findScrollableElement(x, y) 
        {
            // Get the element at the touch position
            const element = document.elementFromPoint(x, y);
        
            // Traverse up the DOM tree to find a scrollable parent
            let current = element;

            while (current && current !== document.body) 
            {
                const style = window.getComputedStyle(current);
        
                // Check if the element is scrollable
                if (
                    (style.overflowY === 'scroll' || style.overflowY === 'auto') &&
                    current.scrollHeight > current.clientHeight
                ) 
                {
                    return current;
                }
                if (
                    (style.overflowX === 'scroll' || style.overflowX === 'auto') &&
                    current.scrollWidth > current.clientWidth
                )
                {
                    return current;
                }
        
                current = current.parentElement;
            }

            // Default to window if no scrollable element is found
            return document.scrollingElement || document.documentElement;
        }

