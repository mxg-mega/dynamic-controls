export class ControlManager {
    public canvas: HTMLCanvasElement;
    private ongoingTouches: Map<any, any>;
    private firstTPos: any;

    constructor(canvas: HTMLCanvasElement, ongoingTouches: Map<any, any>) {
        this.canvas = canvas;
        this.ongoingTouches = ongoingTouches;
    }

    public getContext() {
        const ctx = this.canvas?.getContext("2d");
        return ctx;
    }

    // private colorForTouch(touch: Touch) {
    //     const r = touch.identifier % 16;
    //     const g = Math.floor(touch.identifier / 3) % 16;
    //     const b = Math.floor(touch.identifier / 7) % 16;
    //     // convert to hex digits
    //     return `#${r.toString(16)}${g.toString(16)}${b.toString(16)}`;
    // }
    private colorForTouch(touch: Touch) {
        return '#ffffff';  // All touches white
    }
    public getFTouchPosition () {
        return this.firstTPos;
    }
    public handleStart(event: TouchEvent) : void {
        event.preventDefault();
        const ctx = this.getContext();
        for (const changedTouch of event.changedTouches){
            const touch = {
                pageX: changedTouch.clientX,
                pageY: changedTouch.clientY,
                color: this.colorForTouch(changedTouch)
            };
            this.firstTPos = touch;
            this.ongoingTouches.set(changedTouch.identifier, touch);
            if (ctx) {
                ctx.beginPath();
                ctx.arc(touch.pageX, touch.pageY, 4, 0, 2 * Math.PI, false);
                ctx.fillStyle = touch.color;
                ctx.fill();
            }
        }
    }

    public handleMove(event: TouchEvent) : void {
        event.preventDefault();
        const ctx = this.getContext();
        for (const changedTouch of event.changedTouches){
            const prevTouch = this.ongoingTouches.get(changedTouch.identifier);
            if (prevTouch && ctx) {
                ctx.beginPath();
                ctx.moveTo(prevTouch.pageX, prevTouch.pageY);
                ctx.lineTo(changedTouch.pageX, changedTouch.pageY);
                ctx.strokeStyle = prevTouch.color;
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';
                ctx.stroke();

                // Update stored position
                this.ongoingTouches.set(changedTouch.identifier, {
                    pageX: changedTouch.pageX,
                    pageY: changedTouch.pageY,
                    color: prevTouch.color
                });
            }
        }
    }

    public handleEnd(event: TouchEvent) : void {
        event.preventDefault();
        for (const changedTouch of event.changedTouches){
            this.ongoingTouches.delete(changedTouch.identifier);
        }
    }
}

// const canvas = document.getElementById('canvas') as HTMLCanvasElement;
// const ctx = canvas.getContext('2d');
// const ongoingTouches = new Map();